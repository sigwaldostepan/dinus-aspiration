import { env } from "../../infra/config/env";
import {
	generateJson,
	isRetryableError,
	isTimeoutError,
} from "../../infra/gemini/client";
import { logger } from "../../infra/logger/logger";
import { AiTopicModel } from "./model";
import { AiTopicRepository } from "./repository";

const MAX_LABEL_LENGTH = 80;
const BATCH_BUDGET_MS = 3 * 60_000;
const RETRY_COOLDOWN_MS = 30_000;
const MAX_CONSECUTIVE_RETRYABLE = 3;

function normalizeLabel(raw: string) {
	return raw.replace(/\s+/g, " ").trim().slice(0, MAX_LABEL_LENGTH);
}

export function parseTopic(text: string) {
	const value = JSON.parse(text) as { topic?: unknown };
	if (typeof value?.topic !== "string") return null;
	return normalizeLabel(value.topic) || null;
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
		`Topik yang sudah ada: ${existingLabels.length ? existingLabels.join("; ") : "(belum ada)"}`,
		"",
		`Judul: ${title}`,
		`Deskripsi: ${description}`,
		"",
		'Jawab dalam JSON dengan format {"topic": "..."}.',
	].join("\n");
}

export abstract class AiTopicService {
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
					const parsed = parseTopic(text);
					if (!parsed) throw new Error("Respons Gemini tidak valid");

					const label = matchExistingLabel(parsed, labels);
					await AiTopicRepository.saveAssignment(aspiration.id, label);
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
}
