import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import * as gemini from "../../infra/gemini/client";
import { AiTopicRepository } from "./repository";
import {
	AiTopicService,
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
