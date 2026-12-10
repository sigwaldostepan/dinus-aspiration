import { status } from "elysia";
import { env } from "../../infra/config/env";
import { tryWithAdvisoryLock } from "../../infra/database/database";
import {
	generateJson,
	isRetryableError,
	isTimeoutError,
} from "../../infra/gemini/client";
import { logger } from "../../infra/logger/logger";
import { resolvePeriod, type TopicPeriod } from "./period";
import { AiTopicModel } from "./model";
import { AiTopicRepository } from "./repository";

const TOP_LIMIT = 10;
const WIB_OFFSET_MS = 7 * 60 * 60_000;

function todayInWib() {
	return new Date(Date.now() + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

function periodInfo(type: TopicPeriod, range: { start: Date; end: Date }) {
	return {
		type,
		start: range.start.toISOString(),
		end: range.end.toISOString(),
	};
}

const MAX_LABEL_LENGTH = 80;
const MIN_KEYWORDS = 3;
const MAX_KEYWORDS = 5;
const BATCH_BUDGET_MS = 3 * 60_000;
const RETRY_COOLDOWN_MS = 30_000;
const MAX_CONSECUTIVE_RETRYABLE = 3;
export const AI_TOPIC_LOCK_KEY = 827_341;
export const AI_TOPIC_WORKER_NAME = "ai-topic";

export type WorkerTrigger = "cron" | "http";
export type WorkerOutcome = "success" | "partial" | "failed" | "skipped";

type BatchResult = {
	processed: number;
	failed: number;
	deferred: number;
};

export function classifyBatchOutcome(result: BatchResult): {
	outcome: Exclude<WorkerOutcome, "skipped">;
	success: boolean;
} {
	if (result.failed === 0 && result.deferred === 0) {
		return { outcome: "success", success: true };
	}
	if (result.processed > 0) {
		return { outcome: "partial", success: true };
	}
	return { outcome: "failed", success: false };
}

function formatWorkerRun(
	row: NonNullable<Awaited<ReturnType<typeof AiTopicRepository.findLatestWorkerRun>>>,
) {
	return {
		id: row.id,
		trigger: (row.trigger === "http" ? "http" : "cron") as WorkerTrigger,
		status: row.status,
		success: row.success,
		processed: row.processed,
		failed: row.failed,
		deferred: row.deferred,
		errorMessage: row.errorMessage,
		startedAt: row.startedAt.toISOString(),
		finishedAt: row.finishedAt.toISOString(),
		durationMs: row.durationMs,
	};
}

async function recordWorkerRunSafe(input: {
	trigger: WorkerTrigger;
	status: WorkerOutcome;
	success: boolean;
	processed: number;
	failed: number;
	deferred: number;
	errorMessage: string | null;
	startedAt: Date;
	finishedAt: Date;
	durationMs: number;
}) {
	try {
		await AiTopicRepository.recordWorkerRun({
			workerName: AI_TOPIC_WORKER_NAME,
			...input,
		});
	} catch (err) {
		logger.warn({ err, trigger: input.trigger }, "Gagal menyimpan status worker");
	}
}

function normalizeLabel(raw: string) {
	return raw.replace(/\s+/g, " ").trim().slice(0, MAX_LABEL_LENGTH);
}

export function parseAssignment(text: string) {
	const value = JSON.parse(text) as {
		topic?: unknown;
		keywords?: unknown;
		description?: unknown;
	};
	if (typeof value?.topic !== "string") return null;
	const topic = normalizeLabel(value.topic);
	if (!topic) return null;

	const keywords = Array.isArray(value.keywords)
		? value.keywords
				.filter((item): item is string => typeof item === "string")
				.map((item) => item.replace(/\s+/g, " ").trim())
				.filter(Boolean)
				.slice(0, MAX_KEYWORDS)
		: [];
	const description =
		typeof value.description === "string" ? value.description.trim() : "";

	return {
		topic,
		keywords: keywords.length >= MIN_KEYWORDS ? keywords : null,
		description: description || null,
	};
}

export function matchExistingLabel(label: string, existing: string[]) {
	const lower = label.toLowerCase();
	return existing.find((item) => item.toLowerCase() === lower) ?? label;
}

function buildPrompt(
	title: string,
	description: string,
	existingLabels: string[],
) {
	return [
		"Kelompokkan aspirasi mahasiswa berikut ke dalam satu topik singkat dalam Bahasa Indonesia (2-5 kata, huruf kapital di awal setiap kata).",
		"Jika salah satu topik yang sudah ada sesuai maknanya, gunakan topik tersebut persis sebagaimana tertulis.",
		"Hanya buat topik baru jika tidak ada topik yang sudah ada yang sesuai.",
		"Berikan 3 sampai 5 kata kunci singkat dalam Bahasa Indonesia untuk topik tersebut.",
		"Berikan deskripsi topik 1 sampai 2 kalimat dalam Bahasa Indonesia.",
		`Topik yang sudah ada: ${existingLabels.length ? existingLabels.join("; ") : "(belum ada)"}`,
		"",
		`Judul: ${title}`,
		`Deskripsi: ${description}`,
		"",
		'Jawab dalam JSON dengan format {"topic": "...", "keywords": ["..."], "description": "..."}.',
	].join("\n");
}

function buildTopicPrompt(label: string, samples: { title: string; description: string }[]) {
	return [
		"Buat kata kunci dan deskripsi untuk topik aspirasi mahasiswa berikut dalam Bahasa Indonesia.",
		"Berikan 3 sampai 5 kata kunci singkat.",
		"Berikan deskripsi topik 1 sampai 2 kalimat.",
		"",
		`Topik: ${label}`,
		...samples.map((sample) => `Contoh aspirasi: ${sample.title} - ${sample.description}`),
		"",
		'Jawab dalam JSON dengan format {"topic": "...", "keywords": ["..."], "description": "..."}.',
	].join("\n");
}

function previousDate(period: TopicPeriod, date: string) {
	const [year, month, day] = date.split("-").map(Number);
	if (period === "month") {
		return new Date(Date.UTC(year, month - 2, 1)).toISOString().slice(0, 10);
	}
	return new Date(Date.UTC(year, month - 1, day - 7)).toISOString().slice(0, 10);
}

function percentChange(current: number, previous: number) {
	if (previous === 0) return null;
	return Math.round(((current - previous) / previous) * 100);
}

export abstract class AiTopicService {
	private static isRunning = false;

	static async listTopTopics(period: TopicPeriod, date = todayInWib()) {
		const range = resolvePeriod(period, date);
		const prevDate = previousDate(period, date);
		const prevRange = resolvePeriod(period, prevDate);

		const [rows, prevRows, summary, prevSummary] = await Promise.all([
			AiTopicRepository.findTopTopics(range, TOP_LIMIT),
			AiTopicRepository.findTopTopics(prevRange, TOP_LIMIT),
			AiTopicRepository.findPeriodSummary(range),
			AiTopicRepository.findPeriodSummary(prevRange),
		]);
		const prevCounts = await AiTopicRepository.findTopicCounts(
			prevRange,
			rows.map((row) => row.id),
		);

		const prevCountById = new Map(
			prevCounts.map((row) => [row.id, Number(row.aspirationCount)]),
		);
		const current = summary[0];
		const previous = prevSummary[0];
		const analyzedCount = Number(current.analyzedCount);
		const previousAnalyzedCount = Number(previous.analyzedCount);
		const keywordSet = new Set(rows.flatMap((row) => row.keywords ?? []));

		const toItem = (row: (typeof rows)[number], index: number) => ({
			id: row.id,
			label: row.label,
			keywords: row.keywords,
			aspirationCount: Number(row.aspirationCount),
			rank: index + 1,
		});

		return {
			period: periodInfo(period, range),
			trend: percentChange(analyzedCount, previousAnalyzedCount),
			summary: {
				analyzedCount,
				topicCount: Number(current.topicCount),
				dominantKeywordCount: keywordSet.size,
				updatedAt: current.updatedAt
					? new Date(current.updatedAt).toISOString()
					: null,
			},
			items: rows.map((row, index) => ({
				...toItem(row, index),
				trend: percentChange(
					Number(row.aspirationCount),
					prevCountById.get(row.id) ?? 0,
				),
			})),
			previous: {
				period: periodInfo(period, prevRange),
				items: prevRows.slice(0, 3).map(toItem),
			},
		};
	}

	static async getTopicDetail(
		topicId: string,
		period: TopicPeriod,
		date = todayInWib(),
	) {
		const [topic] = await AiTopicRepository.findTopicById(topicId);
		if (!topic) throw status(404, { message: "Topik tidak ditemukan." });

		const range = resolvePeriod(period, date);
		const aspirations = await AiTopicRepository.findTopicAspirations(
			topicId,
			range,
		);
		const totalSupport = aspirations.reduce(
			(sum, item) => sum + item.supportCount,
			0,
		);

		return {
			id: topic.id,
			label: topic.label,
			description: topic.description,
			keywords: topic.keywords,
			period: periodInfo(period, range),
			stats: {
				aspirationCount: aspirations.length,
				totalSupport,
			},
			aspirations: aspirations.map((item) => ({
				...item,
				publishedAt: item.publishedAt?.toISOString() ?? "",
			})),
		};
	}

	static async updateDescription(topicId: string, description: string) {
		const updated = await AiTopicRepository.updateDescription(
			topicId,
			description.trim(),
		);
		if (!updated) throw status(404, { message: "Topik tidak ditemukan." });
	}

	static async backfillTopicFields(limit: number) {
		const topics = await AiTopicRepository.findTopicsMissingFields(limit);
		let filled = 0;
		let failed = 0;

		for (const topic of topics) {
			try {
				const samples = await AiTopicRepository.findSampleTitles(topic.id, 5);
				const text = await generateJson(
					buildTopicPrompt(topic.label, samples),
					AiTopicModel.assignment,
				);
				const parsed = parseAssignment(text);
				if (!parsed) throw new Error("Respons Gemini tidak valid");
				await AiTopicRepository.fillTopicFields(topic.id, {
					keywords: parsed.keywords,
					description: parsed.description,
				});
				filled++;
			} catch (error) {
				failed++;
				logger.error({ err: error, topicId: topic.id }, "Backfill topik gagal");
			}
		}

		return { filled, failed, remaining: topics.length - filled - failed };
	}

	static async processBatch() {
		const startedAt = Date.now();
		const pending = await AiTopicRepository.findUnprocessed(
			env.AI_TOPIC_BATCH_SIZE,
		);
		if (!pending.length) return { processed: 0, failed: 0, deferred: 0 };

		const topics = await AiTopicRepository.findTopicLabels();
		const labels = topics.map((item) => item.label);
		const outOfTime = () => Date.now() - startedAt > BATCH_BUDGET_MS;

		let processed = 0;
		let failed = 0;

		const pass = async (items: { id: string; title: string; description: string }[]) => {
			const retryable: typeof items = [];
			let consecutive = 0;

			for (const aspiration of items) {
				if (outOfTime() || consecutive >= MAX_CONSECUTIVE_RETRYABLE) break;
				try {
					logger.info({ aspirationId: aspiration.id }, "AI topic memproses aspirasi");
					const text = await generateJson(
						buildPrompt(aspiration.title, aspiration.description, labels),
						AiTopicModel.assignment,
					);
					const parsed = parseAssignment(text);
					if (!parsed) throw new Error("Respons Gemini tidak valid");

					const label = matchExistingLabel(parsed.topic, labels);
					await AiTopicRepository.saveAssignment(aspiration.id, {
						label,
						keywords: parsed.keywords,
						description: parsed.description,
					});
					if (!labels.includes(label)) labels.push(label);
					processed++;
					consecutive = 0;
				} catch (error) {
					if (isRetryableError(error) || isTimeoutError(error)) {
						consecutive++;
						retryable.push(aspiration);
						logger.warn({ err: error, aspirationId: aspiration.id }, "AI topic ditunda, dicoba ulang");
					} else {
						// shortcut: gagal dicoba ulang pada run berikutnya tanpa batas percobaan, naikkan jika ada aspirasi yang selalu gagal
						failed++;
						logger.error({ err: error, aspirationId: aspiration.id }, "AI topic gagal");
					}
				}
			}

			return retryable;
		};

		const retryable = await pass(pending);
		if (retryable.length && !outOfTime()) {
			await Bun.sleep(RETRY_COOLDOWN_MS);
			await pass(retryable);
		}

		return { processed, failed, deferred: pending.length - processed - failed };
	}

	static async runLockedBatch(trigger: WorkerTrigger = "cron") {
		const startedAt = new Date();
		const startMs = performance.now();
		const elapsedMs = () => Math.max(0, Math.round(performance.now() - startMs));

		if (AiTopicService.isRunning) {
			const durationMs = elapsedMs();
			logger.info(
				{ trigger, outcome: "skipped", success: true, durationMs },
				"AI topic worker dilewati, run sebelumnya masih berjalan",
			);
			await recordWorkerRunSafe({
				trigger,
				status: "skipped",
				success: true,
				processed: 0,
				failed: 0,
				deferred: 0,
				errorMessage: null,
				startedAt,
				finishedAt: new Date(),
				durationMs,
			});
			return {
				status: "skipped" as const,
				outcome: "skipped" as const,
				success: true as const,
				durationMs,
			};
		}

		AiTopicService.isRunning = true;
		try {
			const lock = await tryWithAdvisoryLock(AI_TOPIC_LOCK_KEY, () =>
				AiTopicService.processBatch(),
			);
			const durationMs = elapsedMs();
			if (!lock.acquired) {
				logger.info(
					{ trigger, outcome: "skipped", success: true, durationMs },
					"AI topic worker dilewati, run sebelumnya masih berjalan",
				);
				await recordWorkerRunSafe({
					trigger,
					status: "skipped",
					success: true,
					processed: 0,
					failed: 0,
					deferred: 0,
					errorMessage: null,
					startedAt,
					finishedAt: new Date(),
					durationMs,
				});
				return {
					status: "skipped" as const,
					outcome: "skipped" as const,
					success: true as const,
					durationMs,
				};
			}

			const { outcome, success } = classifyBatchOutcome(lock.result);
			const report = {
				trigger,
				outcome,
				success,
				durationMs,
				...lock.result,
			};

			if (outcome === "failed") {
				logger.error(report, "AI topic worker gagal");
			} else if (outcome === "partial") {
				logger.warn(report, "AI topic worker selesai dengan sebagian kegagalan");
			} else {
				logger.info(report, "AI topic worker selesai");
			}

			await recordWorkerRunSafe({
				trigger,
				status: outcome,
				success,
				processed: lock.result.processed,
				failed: lock.result.failed,
				deferred: lock.result.deferred,
				errorMessage: null,
				startedAt,
				finishedAt: new Date(),
				durationMs,
			});

			return {
				status: "completed" as const,
				outcome,
				success,
				durationMs,
				result: lock.result,
			};
		} catch (error) {
			const durationMs = elapsedMs();
			const errorMessage =
				error instanceof Error ? error.message : String(error);
			logger.error(
				{ err: error, trigger, outcome: "failed", success: false, durationMs },
				"AI topic worker gagal",
			);
			await recordWorkerRunSafe({
				trigger,
				status: "failed",
				success: false,
				processed: 0,
				failed: 0,
				deferred: 0,
				errorMessage,
				startedAt,
				finishedAt: new Date(),
				durationMs,
			});
			throw error;
		} finally {
			AiTopicService.isRunning = false;
		}
	}

	static triggerBatch(): { status: "accepted" | "skipped" } {
		if (AiTopicService.isRunning) {
			return { status: "skipped" };
		}
		void AiTopicService.runLockedBatch("http").catch((err) =>
			logger.error({ err }, "AI topic worker gagal"),
		);
		return { status: "accepted" };
	}

	static async getWorkerStatus() {
		const latest = await AiTopicRepository.findLatestWorkerRun(
			AI_TOPIC_WORKER_NAME,
		);
		const latestExecuted =
			latest && latest.status !== "skipped"
				? latest
				: await AiTopicRepository.findLatestExecutedWorkerRun(
						AI_TOPIC_WORKER_NAME,
					);

		return {
			running: AiTopicService.isRunning,
			lastRun: latest ? formatWorkerRun(latest) : null,
			lastExecutedRun: latestExecuted ? formatWorkerRun(latestExecuted) : null,
		};
	}
}
