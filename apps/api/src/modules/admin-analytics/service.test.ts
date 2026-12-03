import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import { AdminAnalyticsRepository } from "./repository";
import { AdminAnalyticsService } from "./service";

afterEach(() => {
	mock.restore();
});

describe("AdminAnalyticsService.overview", () => {
	test("passes the parsed date range to the repository and returns its totals", async () => {
		const find = spyOn(AdminAnalyticsRepository, "findOverview").mockResolvedValue({
			totalAspirations: 10,
			publishedAspirations: 7,
			totalTopics: 3,
		});

		const result = await AdminAnalyticsService.overview({
			from: "2026-01-01T00:00:00.000Z",
			to: "2026-02-01T00:00:00.000Z",
		});

		expect(find).toHaveBeenCalledWith({
			from: new Date("2026-01-01T00:00:00.000Z"),
			to: new Date("2026-02-01T00:00:00.000Z"),
		});
		expect(result).toEqual({ totalAspirations: 10, publishedAspirations: 7, totalTopics: 3 });
	});

	test("leaves an open range when no dates are given", async () => {
		const find = spyOn(AdminAnalyticsRepository, "findOverview").mockResolvedValue({
			totalAspirations: 0,
			publishedAspirations: 0,
			totalTopics: 0,
		});

		await AdminAnalyticsService.overview({});

		expect(find).toHaveBeenCalledWith({ from: undefined, to: undefined });
	});
});

describe("AdminAnalyticsService.categories", () => {
	test("converts the count from the database into a number", async () => {
		spyOn(AdminAnalyticsRepository, "findCategoryDistribution").mockResolvedValue([
			{ id: "cat-1", name: "Fasilitas", count: "4" as unknown as number },
			{ id: "cat-2", name: "Akademik", count: 0 },
		]);

		const result = await AdminAnalyticsService.categories({});

		expect(result).toEqual([
			{ id: "cat-1", name: "Fasilitas", count: 4 },
			{ id: "cat-2", name: "Akademik", count: 0 },
		]);
	});
});

describe("AdminAnalyticsService.statuses", () => {
	test("returns every status in order, filling missing ones with 0", async () => {
		spyOn(AdminAnalyticsRepository, "findStatusDistribution").mockResolvedValue([
			{ label: "completed", count: "3" as unknown as number },
			{ label: "accepted", count: 1 },
		]);

		const result = await AdminAnalyticsService.statuses({});

		expect(result).toEqual([
			{ label: "accepted", count: 1 },
			{ label: "under_review", count: 0 },
			{ label: "in_progress", count: 0 },
			{ label: "completed", count: 3 },
			{ label: "rejected", count: 0 },
		]);
	});
});

describe("AdminAnalyticsService.topics", () => {
	test("asks for the top 10 topics and converts aspirationCount to a number", async () => {
		const find = spyOn(AdminAnalyticsRepository, "findTopicResults").mockResolvedValue([
			{
				id: "topic-1",
				label: "Wi-Fi",
				description: null,
				aspirationCount: "5" as unknown as number,
			},
		]);

		const result = await AdminAnalyticsService.topics({ from: "2026-01-01T00:00:00.000Z" });

		expect(find).toHaveBeenCalledWith(10, {
			from: new Date("2026-01-01T00:00:00.000Z"),
			to: undefined,
		});
		expect(result).toEqual([
			{ id: "topic-1", label: "Wi-Fi", description: null, aspirationCount: 5 },
		]);
	});
});

describe("AdminAnalyticsService.activity", () => {
	test("uses the default limit of 5 and returns ISO timestamps", async () => {
		const find = spyOn(AdminAnalyticsRepository, "findActivity").mockResolvedValue([
			{
				id: "h-1",
				aspirationId: "a-1",
				title: "Wi-Fi lambat",
				handlingStatus: "accepted",
				actorName: "Admin",
				createdAt: new Date("2026-01-03T10:00:00.000Z"),
			},
		]);

		const result = await AdminAnalyticsService.activity({});

		expect(find).toHaveBeenCalledWith(5);
		expect(result).toEqual([
			{
				id: "h-1",
				aspirationId: "a-1",
				title: "Wi-Fi lambat",
				handlingStatus: "accepted",
				actorName: "Admin",
				createdAt: "2026-01-03T10:00:00.000Z",
			},
		]);
	});

	test("uses the requested limit when given", async () => {
		const find = spyOn(AdminAnalyticsRepository, "findActivity").mockResolvedValue([]);

		await AdminAnalyticsService.activity({ limit: 12 });

		expect(find).toHaveBeenCalledWith(12);
	});
});

describe("AdminAnalyticsService.frequency", () => {
	test("converts submitted counts to numbers and keeps the date", async () => {
		spyOn(AdminAnalyticsRepository, "findFrequency").mockResolvedValue([
			{ date: "2026-01-02", submitted: "3" as unknown as number },
		]);

		const result = await AdminAnalyticsService.frequency({});

		expect(result).toEqual([{ date: "2026-01-02", submitted: 3 }]);
	});
});
