import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import * as database from "../../infra/database/database";
import * as gemini from "../../infra/gemini/client";
import { logger } from "../../infra/logger/logger";
import { AiTopicRepository } from "./repository";
import {
	AI_TOPIC_LOCK_KEY,
	AI_TOPIC_WORKER_NAME,
	AiTopicService,
	classifyBatchOutcome,
	matchExistingLabel,
	parseAssignment,
} from "./service";

describe("parseAssignment", () => {
	test("mengambil topik, kata kunci, dan deskripsi serta merapikan spasi", () => {
		expect(
			parseAssignment(
				'{"topic": "  Kualitas   Jaringan Internet  ", "keywords": [" wifi ", "sinyal", "kampus"], "description": " Keluhan koneksi. "}',
			),
		).toEqual({
			topic: "Kualitas Jaringan Internet",
			keywords: ["wifi", "sinyal", "kampus"],
			description: "Keluhan koneksi.",
		});
	});

	test("menolak respons yang tidak memiliki topik string", () => {
		expect(parseAssignment('{"label": "Wi-Fi"}')).toBeNull();
		expect(parseAssignment('{"topic": 42}')).toBeNull();
		expect(parseAssignment('{"topic": "   "}')).toBeNull();
	});

	test("mengosongkan kata kunci yang kurang dari tiga dan deskripsi kosong", () => {
		expect(
			parseAssignment('{"topic": "Wi-Fi", "keywords": ["wifi"], "description": "  "}'),
		).toEqual({ topic: "Wi-Fi", keywords: null, description: null });
	});

	test("membatasi kata kunci maksimal lima", () => {
		const result = parseAssignment(
			'{"topic": "Wi-Fi", "keywords": ["a", "b", "c", "d", "e", "f"], "description": "x"}',
		);
		expect(result?.keywords).toHaveLength(5);
	});
});

describe("matchExistingLabel", () => {
	test("memakai label yang sudah ada jika hanya berbeda huruf besar-kecil", () => {
		expect(matchExistingLabel("jaringan kampus", ["Jaringan Kampus"])).toBe(
			"Jaringan Kampus",
		);
	});

	test("memakai label baru jika tidak ada yang cocok", () => {
		expect(matchExistingLabel("Kenyamanan Kelas", ["Jaringan Kampus"])).toBe(
			"Kenyamanan Kelas",
		);
	});
});

afterEach(() => {
	mock.restore();
});

const TOPIC_ID = "44444444-4444-4444-8444-444444444444";
const range = { start: new Date("2026-01-05T00:00:00.000Z"), end: new Date("2026-01-12T00:00:00.000Z") };

describe("AiTopicService.listTopTopics", () => {
	test("returns the summary, items with rank and trend, and the previous period", async () => {
		spyOn(AiTopicRepository, "findTopTopics")
			.mockResolvedValueOnce([
				{ id: TOPIC_ID, label: "Wi-Fi", keywords: ["wifi", "sinyal"], aspirationCount: 8 as never },
			])
			.mockResolvedValueOnce([
				{ id: "t-2", label: "Kantin", keywords: null, aspirationCount: 2 as never },
			]);
		spyOn(AiTopicRepository, "findPeriodSummary")
			.mockResolvedValueOnce([
				{ analyzedCount: 10 as never, topicCount: 2 as never, updatedAt: new Date("2026-01-09T00:00:00.000Z") },
			])
			.mockResolvedValueOnce([{ analyzedCount: 5 as never, topicCount: 1 as never, updatedAt: null }]);
		spyOn(AiTopicRepository, "findTopicCounts").mockResolvedValue([
			{ id: TOPIC_ID, aspirationCount: 4 as never },
		]);

		const result = await AiTopicService.listTopTopics("week", "2026-01-07");

		expect(result.trend).toBe(100);
		expect(result.summary).toEqual({
			analyzedCount: 10,
			topicCount: 2,
			dominantKeywordCount: 2,
			updatedAt: "2026-01-09T00:00:00.000Z",
		});
		expect(result.items).toEqual([
			{
				id: TOPIC_ID,
				label: "Wi-Fi",
				keywords: ["wifi", "sinyal"],
				aspirationCount: 8,
				rank: 1,
				trend: 100,
			},
		]);
		expect(result.previous.items).toEqual([
			{ id: "t-2", label: "Kantin", keywords: null, aspirationCount: 2, rank: 1 },
		]);
		expect(result.period.type).toBe("week");
	});

	test("reports a null trend when the previous period had no analyzed aspirations", async () => {
		spyOn(AiTopicRepository, "findTopTopics").mockResolvedValue([]);
		spyOn(AiTopicRepository, "findPeriodSummary")
			.mockResolvedValueOnce([{ analyzedCount: 3 as never, topicCount: 1 as never, updatedAt: null }])
			.mockResolvedValueOnce([{ analyzedCount: 0 as never, topicCount: 0 as never, updatedAt: null }]);
		spyOn(AiTopicRepository, "findTopicCounts").mockResolvedValue([]);

		const result = await AiTopicService.listTopTopics("month", "2026-01-15");

		expect(result.trend).toBeNull();
		expect(result.period.type).toBe("month");
	});

	test("counts distinct keywords across topics", async () => {
		spyOn(AiTopicRepository, "findTopTopics").mockResolvedValue([
			{ id: "t-1", label: "A", keywords: ["wifi", "sinyal"], aspirationCount: 1 as never },
			{ id: "t-2", label: "B", keywords: ["sinyal", "kampus"], aspirationCount: 1 as never },
		]);
		spyOn(AiTopicRepository, "findPeriodSummary").mockResolvedValue([
			{ analyzedCount: 2 as never, topicCount: 2 as never, updatedAt: null },
		]);
		spyOn(AiTopicRepository, "findTopicCounts").mockResolvedValue([]);

		const result = await AiTopicService.listTopTopics("week", "2026-01-07");

		expect(result.summary.dominantKeywordCount).toBe(3);
	});
});

describe("AiTopicService.getTopicDetail", () => {
	test("returns the topic with stats summed from its aspirations", async () => {
		spyOn(AiTopicRepository, "findTopicById").mockResolvedValue([
			{ id: TOPIC_ID, label: "Wi-Fi", description: "Keluhan", keywords: ["wifi"] },
		]);
		spyOn(AiTopicRepository, "findTopicAspirations").mockResolvedValue([
			{ id: "a-1", title: "A", publishedAt: new Date("2026-01-06T00:00:00.000Z"), supportCount: 3 },
			{ id: "a-2", title: "B", publishedAt: null, supportCount: 4 },
		]);

		const result = await AiTopicService.getTopicDetail(TOPIC_ID, "week", "2026-01-07");

		expect(result.stats).toEqual({ aspirationCount: 2, totalSupport: 7 });
		expect(result.aspirations).toEqual([
			{ id: "a-1", title: "A", publishedAt: "2026-01-06T00:00:00.000Z", supportCount: 3 },
			{ id: "a-2", title: "B", publishedAt: "", supportCount: 4 },
		]);
		expect(result.label).toBe("Wi-Fi");
	});

	test("throws 404 when the topic does not exist", async () => {
		spyOn(AiTopicRepository, "findTopicById").mockResolvedValue([]);
		const aspirations = spyOn(AiTopicRepository, "findTopicAspirations");

		await expect(AiTopicService.getTopicDetail(TOPIC_ID, "week")).rejects.toMatchObject({
			code: 404,
		});
		expect(aspirations).not.toHaveBeenCalled();
	});
});

describe("AiTopicService.updateDescription", () => {
	test("trims the description before saving", async () => {
		const update = spyOn(AiTopicRepository, "updateDescription").mockResolvedValue(true);

		await AiTopicService.updateDescription(TOPIC_ID, "  Keluhan koneksi  ");

		expect(update).toHaveBeenCalledWith(TOPIC_ID, "Keluhan koneksi");
	});

	test("throws 404 when no topic was updated", async () => {
		spyOn(AiTopicRepository, "updateDescription").mockResolvedValue(false);

		await expect(AiTopicService.updateDescription(TOPIC_ID, "x")).rejects.toMatchObject({
			code: 404,
		});
	});
});

describe("AiTopicService.processBatch", () => {
	const pending = [
		{ id: "a-1", title: "Wi-Fi lambat", description: "Sinyal lemah" },
		{ id: "a-2", title: "Kantin kotor", description: "Bau" },
	];
	const assignment = (topic: string) =>
		JSON.stringify({
			topic,
			keywords: ["satu", "dua", "tiga"],
			description: "Deskripsi",
		});

	test("returns zeros and skips AI when nothing is pending", async () => {
		spyOn(AiTopicRepository, "findUnprocessed").mockResolvedValue([]);
		const generate = spyOn(gemini, "generateJson");

		expect(await AiTopicService.processBatch()).toEqual({
			processed: 0,
			failed: 0,
			deferred: 0,
		});
		expect(generate).not.toHaveBeenCalled();
	});

	test("saves each assignment, reusing an existing label that matches case-insensitively", async () => {
		spyOn(AiTopicRepository, "findUnprocessed").mockResolvedValue(pending);
		spyOn(AiTopicRepository, "findTopicLabels").mockResolvedValue([{ label: "Wi-Fi" }]);
		spyOn(gemini, "generateJson")
			.mockResolvedValueOnce(assignment("wi-fi"))
			.mockResolvedValueOnce(assignment("Kebersihan Kantin"));
		const save = spyOn(AiTopicRepository, "saveAssignment").mockResolvedValue();

		const result = await AiTopicService.processBatch();

		expect(save.mock.calls[0]).toEqual([
			"a-1",
			{ label: "Wi-Fi", keywords: ["satu", "dua", "tiga"], description: "Deskripsi" },
		]);
		expect(save.mock.calls[1][1].label).toBe("Kebersihan Kantin");
		expect(result).toEqual({ processed: 2, failed: 0, deferred: 0 });
	});

	test("counts a non-retryable error as failed and keeps going", async () => {
		spyOn(AiTopicRepository, "findUnprocessed").mockResolvedValue(pending);
		spyOn(AiTopicRepository, "findTopicLabels").mockResolvedValue([]);
		spyOn(gemini, "generateJson")
			.mockResolvedValueOnce("bukan json")
			.mockResolvedValueOnce(assignment("Kantin"));
		const save = spyOn(AiTopicRepository, "saveAssignment").mockResolvedValue();

		const result = await AiTopicService.processBatch();

		expect(save).toHaveBeenCalledTimes(1);
		expect(result).toEqual({ processed: 1, failed: 1, deferred: 0 });
	});

	test("retries a retryable error after the cooldown and counts it once it succeeds", async () => {
		const retryable = Object.assign(new Error("rate limited"), { code: 429 });
		spyOn(AiTopicRepository, "findUnprocessed").mockResolvedValue([pending[0]]);
		spyOn(AiTopicRepository, "findTopicLabels").mockResolvedValue([]);
		spyOn(gemini, "isRetryableError").mockImplementation((error) => error === retryable);
		spyOn(gemini, "generateJson")
			.mockRejectedValueOnce(retryable)
			.mockResolvedValueOnce(assignment("Wi-Fi"));
		const save = spyOn(AiTopicRepository, "saveAssignment").mockResolvedValue();
		const sleep = spyOn(Bun, "sleep").mockResolvedValue(undefined as never);

		const result = await AiTopicService.processBatch();

		expect(sleep).toHaveBeenCalledWith(30_000);
		expect(save).toHaveBeenCalledTimes(1);
		expect(result).toEqual({ processed: 1, failed: 0, deferred: 0 });
	});

	test("defers aspirations that still fail with a retryable error", async () => {
		const retryable = Object.assign(new Error("unavailable"), { code: 503 });
		spyOn(AiTopicRepository, "findUnprocessed").mockResolvedValue([pending[0]]);
		spyOn(AiTopicRepository, "findTopicLabels").mockResolvedValue([]);
		spyOn(gemini, "isRetryableError").mockImplementation((error) => error === retryable);
		spyOn(gemini, "generateJson").mockRejectedValue(retryable);
		spyOn(Bun, "sleep").mockResolvedValue(undefined as never);
		const save = spyOn(AiTopicRepository, "saveAssignment");

		const result = await AiTopicService.processBatch();

		expect(save).not.toHaveBeenCalled();
		expect(result).toEqual({ processed: 0, failed: 0, deferred: 1 });
	});
});

describe("AiTopicService.backfillTopicFields", () => {
	test("fills keywords and description for each topic that is missing them", async () => {
		spyOn(AiTopicRepository, "findTopicsMissingFields").mockResolvedValue([
			{ id: TOPIC_ID, label: "Wi-Fi" },
		]);
		spyOn(AiTopicRepository, "findSampleTitles").mockResolvedValue([
			{ title: "Wi-Fi lambat", description: "Sinyal" },
		]);
		spyOn(gemini, "generateJson").mockResolvedValue(
			JSON.stringify({ topic: "Wi-Fi", keywords: ["a", "b", "c"], description: "Keluhan" }),
		);
		const fill = spyOn(AiTopicRepository, "fillTopicFields").mockResolvedValue();

		const result = await AiTopicService.backfillTopicFields(10);

		expect(fill).toHaveBeenCalledWith(TOPIC_ID, {
			keywords: ["a", "b", "c"],
			description: "Keluhan",
		});
		expect(result).toEqual({ filled: 1, failed: 0, remaining: 0 });
	});

	test("counts a topic as failed when Gemini returns an invalid response", async () => {
		spyOn(AiTopicRepository, "findTopicsMissingFields").mockResolvedValue([
			{ id: TOPIC_ID, label: "Wi-Fi" },
		]);
		spyOn(AiTopicRepository, "findSampleTitles").mockResolvedValue([]);
		spyOn(gemini, "generateJson").mockResolvedValue('{"label": "x"}');
		const fill = spyOn(AiTopicRepository, "fillTopicFields");

		const result = await AiTopicService.backfillTopicFields(10);

		expect(fill).not.toHaveBeenCalled();
		expect(result).toEqual({ filled: 0, failed: 1, remaining: 0 });
	});
});

describe("classifyBatchOutcome", () => {
	test("marks zero failures and zero deferred as success", () => {
		expect(classifyBatchOutcome({ processed: 2, failed: 0, deferred: 0 })).toEqual({
			outcome: "success",
			success: true,
		});
		expect(classifyBatchOutcome({ processed: 0, failed: 0, deferred: 0 })).toEqual({
			outcome: "success",
			success: true,
		});
	});

	test("marks mixed processed and failed/deferred as partial with success=true (warn only)", () => {
		expect(classifyBatchOutcome({ processed: 1, failed: 1, deferred: 0 })).toEqual({
			outcome: "partial",
			success: true,
		});
		expect(classifyBatchOutcome({ processed: 2, failed: 0, deferred: 1 })).toEqual({
			outcome: "partial",
			success: true,
		});
	});

	test("marks zero processed with failures or deferred as failed with success=false", () => {
		expect(classifyBatchOutcome({ processed: 0, failed: 2, deferred: 0 })).toEqual({
			outcome: "failed",
			success: false,
		});
		expect(classifyBatchOutcome({ processed: 0, failed: 0, deferred: 1 })).toEqual({
			outcome: "failed",
			success: false,
		});
	});
});

describe("AiTopicService.runLockedBatch", () => {
	test("runs processBatch inside the advisory lock, logs info, and persists success", async () => {
		const process = spyOn(AiTopicService, "processBatch").mockResolvedValue({
			processed: 2,
			failed: 0,
			deferred: 0,
		});
		const tryLock = spyOn(database, "tryWithAdvisoryLock").mockImplementation(
			async (_key, fn) => ({ acquired: true, result: await fn() }),
		);
		const record = spyOn(AiTopicRepository, "recordWorkerRun").mockResolvedValue(
			undefined as never,
		);
		const logInfo = spyOn(logger, "info").mockImplementation(() => undefined as never);

		const outcome = await AiTopicService.runLockedBatch();

		expect(tryLock).toHaveBeenCalledWith(AI_TOPIC_LOCK_KEY, expect.any(Function));
		expect(process).toHaveBeenCalledTimes(1);
		expect(outcome).toMatchObject({
			status: "completed",
			outcome: "success",
			success: true,
			result: { processed: 2, failed: 0, deferred: 0 },
		});
		expect(logInfo).toHaveBeenCalledWith(
			expect.objectContaining({
				trigger: "cron",
				outcome: "success",
				success: true,
				processed: 2,
				failed: 0,
				deferred: 0,
			}),
			"AI topic worker selesai",
		);
		expect(record).toHaveBeenCalledWith(
			expect.objectContaining({
				workerName: AI_TOPIC_WORKER_NAME,
				trigger: "cron",
				status: "success",
				success: true,
				processed: 2,
				failed: 0,
				deferred: 0,
				errorMessage: null,
			}),
		);
	});

	test("logs warning for partial failures while keeping success=true", async () => {
		spyOn(AiTopicService, "processBatch").mockResolvedValue({
			processed: 2,
			failed: 1,
			deferred: 0,
		});
		spyOn(database, "tryWithAdvisoryLock").mockImplementation(
			async (_key, fn) => ({ acquired: true, result: await fn() }),
		);
		const record = spyOn(AiTopicRepository, "recordWorkerRun").mockResolvedValue(
			undefined as never,
		);
		const logWarn = spyOn(logger, "warn").mockImplementation(() => undefined as never);

		const outcome = await AiTopicService.runLockedBatch("http");

		expect(outcome).toMatchObject({
			status: "completed",
			outcome: "partial",
			success: true,
			result: { processed: 2, failed: 1, deferred: 0 },
		});
		expect(logWarn).toHaveBeenCalledWith(
			expect.objectContaining({
				trigger: "http",
				outcome: "partial",
				success: true,
				processed: 2,
				failed: 1,
				deferred: 0,
			}),
			"AI topic worker selesai dengan sebagian kegagalan",
		);
		expect(record).toHaveBeenCalledWith(
			expect.objectContaining({
				trigger: "http",
				status: "partial",
				success: true,
			}),
		);
	});

	test("logs error and sets success=false when all items fail or defer", async () => {
		spyOn(AiTopicService, "processBatch").mockResolvedValue({
			processed: 0,
			failed: 3,
			deferred: 0,
		});
		spyOn(database, "tryWithAdvisoryLock").mockImplementation(
			async (_key, fn) => ({ acquired: true, result: await fn() }),
		);
		const record = spyOn(AiTopicRepository, "recordWorkerRun").mockResolvedValue(
			undefined as never,
		);
		const logError = spyOn(logger, "error").mockImplementation(() => undefined as never);

		const outcome = await AiTopicService.runLockedBatch("cron");

		expect(outcome).toMatchObject({
			status: "completed",
			outcome: "failed",
			success: false,
			result: { processed: 0, failed: 3, deferred: 0 },
		});
		expect(logError).toHaveBeenCalledWith(
			expect.objectContaining({
				trigger: "cron",
				outcome: "failed",
				success: false,
				processed: 0,
				failed: 3,
			}),
			"AI topic worker gagal",
		);
		expect(record).toHaveBeenCalledWith(
			expect.objectContaining({
				status: "failed",
				success: false,
			}),
		);
	});

	test("returns skipped when the advisory lock is not acquired", async () => {
		const process = spyOn(AiTopicService, "processBatch");
		spyOn(database, "tryWithAdvisoryLock").mockResolvedValue({ acquired: false });
		spyOn(AiTopicRepository, "recordWorkerRun").mockResolvedValue(undefined as never);

		const outcome = await AiTopicService.runLockedBatch();

		expect(process).not.toHaveBeenCalled();
		expect(outcome).toMatchObject({
			status: "skipped",
			outcome: "skipped",
			success: true,
		});
	});

	test("skips immediately without touching the database when a run is already in progress", async () => {
		let releaseLock!: (value: {
			acquired: true;
			result: { processed: number; failed: number; deferred: number };
		}) => void;
		const lockPromise = new Promise<{
			acquired: true;
			result: { processed: number; failed: number; deferred: number };
		}>((resolve) => {
			releaseLock = resolve;
		});
		const tryLock = spyOn(database, "tryWithAdvisoryLock").mockReturnValueOnce(
			lockPromise,
		);
		spyOn(AiTopicRepository, "recordWorkerRun").mockResolvedValue(undefined as never);

		const firstRun = AiTopicService.runLockedBatch();
		const secondRun = await AiTopicService.runLockedBatch();

		expect(secondRun).toMatchObject({
			status: "skipped",
			outcome: "skipped",
			success: true,
		});
		expect(tryLock).toHaveBeenCalledTimes(1);

		releaseLock({ acquired: true, result: { processed: 1, failed: 0, deferred: 0 } });
		expect(await firstRun).toMatchObject({
			status: "completed",
			outcome: "success",
			success: true,
			result: { processed: 1, failed: 0, deferred: 0 },
		});
	});

	test("records failure and resets the in-process guard after an error so later runs can proceed", async () => {
		const tryLock = spyOn(database, "tryWithAdvisoryLock")
			.mockRejectedValueOnce(new Error("db error"))
			.mockResolvedValueOnce({
				acquired: true,
				result: { processed: 0, failed: 0, deferred: 0 },
			});
		const record = spyOn(AiTopicRepository, "recordWorkerRun").mockResolvedValue(
			undefined as never,
		);
		spyOn(logger, "error").mockImplementation(() => undefined as never);

		await expect(AiTopicService.runLockedBatch()).rejects.toThrow("db error");
		expect(record).toHaveBeenCalledWith(
			expect.objectContaining({
				status: "failed",
				success: false,
				errorMessage: "db error",
			}),
		);
		expect(await AiTopicService.runLockedBatch()).toMatchObject({
			status: "completed",
			outcome: "success",
			success: true,
			result: { processed: 0, failed: 0, deferred: 0 },
		});
		expect(tryLock).toHaveBeenCalledTimes(2);
	});
});

describe("AiTopicService.getWorkerStatus", () => {
	test("returns latest run and falls back to latest non-skipped run when latest is skipped", async () => {
		const skippedRow = {
			id: "run-2",
			workerName: AI_TOPIC_WORKER_NAME,
			trigger: "cron",
			status: "skipped" as const,
			success: true,
			processed: 0,
			failed: 0,
			deferred: 0,
			errorMessage: null,
			startedAt: new Date("2026-01-10T00:05:00.000Z"),
			finishedAt: new Date("2026-01-10T00:05:01.000Z"),
			durationMs: 1000,
		};
		const failedRow = {
			id: "run-1",
			workerName: AI_TOPIC_WORKER_NAME,
			trigger: "http",
			status: "failed" as const,
			success: false,
			processed: 0,
			failed: 2,
			deferred: 0,
			errorMessage: null,
			startedAt: new Date("2026-01-10T00:00:00.000Z"),
			finishedAt: new Date("2026-01-10T00:00:10.000Z"),
			durationMs: 10_000,
		};
		spyOn(AiTopicRepository, "findLatestWorkerRun").mockResolvedValue(skippedRow);
		spyOn(AiTopicRepository, "findLatestExecutedWorkerRun").mockResolvedValue(failedRow);

		const status = await AiTopicService.getWorkerStatus();

		expect(status).toEqual({
			running: false,
			lastRun: {
				id: "run-2",
				trigger: "cron",
				status: "skipped",
				success: true,
				processed: 0,
				failed: 0,
				deferred: 0,
				errorMessage: null,
				startedAt: "2026-01-10T00:05:00.000Z",
				finishedAt: "2026-01-10T00:05:01.000Z",
				durationMs: 1000,
			},
			lastExecutedRun: {
				id: "run-1",
				trigger: "http",
				status: "failed",
				success: false,
				processed: 0,
				failed: 2,
				deferred: 0,
				errorMessage: null,
				startedAt: "2026-01-10T00:00:00.000Z",
				finishedAt: "2026-01-10T00:00:10.000Z",
				durationMs: 10_000,
			},
		});
	});
});

describe("AiTopicService.triggerBatch", () => {
	test("starts a background run and skips overlapping triggers while running", async () => {
		let releaseLock!: (value: {
			acquired: true;
			result: { processed: number; failed: number; deferred: number };
		}) => void;
		const lockPromise = new Promise<{
			acquired: true;
			result: { processed: number; failed: number; deferred: number };
		}>((resolve) => {
			releaseLock = resolve;
		});
		const tryLock = spyOn(database, "tryWithAdvisoryLock").mockReturnValueOnce(
			lockPromise,
		);
		spyOn(AiTopicRepository, "recordWorkerRun").mockResolvedValue(undefined as never);

		expect(AiTopicService.triggerBatch()).toEqual({ status: "accepted" });
		expect(AiTopicService.triggerBatch()).toEqual({ status: "skipped" });
		expect(tryLock).toHaveBeenCalledTimes(1);

		releaseLock({ acquired: true, result: { processed: 1, failed: 0, deferred: 0 } });
		await lockPromise;
		await new Promise((resolve) => setTimeout(resolve, 0));
	});

	test("logs an error when the background run fails", async () => {
		const error = new Error("unexpected failure");
		spyOn(AiTopicService, "runLockedBatch").mockRejectedValueOnce(error);
		const logError = spyOn(logger, "error").mockImplementation(() => undefined as never);

		expect(AiTopicService.triggerBatch()).toEqual({ status: "accepted" });
		await new Promise((resolve) => setTimeout(resolve, 0));

		expect(logError).toHaveBeenCalledWith({ err: error }, "AI topic worker gagal");
	});
});
