import {
	AdminAnalyticsRepository,
	type DateRange,
} from "./repository";

const TOPIC_RESULT_LIMIT = 10;
const ACTIVITY_LIMIT = 5;
const STATUSES = [
	"accepted",
	"under_review",
	"in_progress",
	"completed",
	"rejected",
] as const;

function toRange({ from, to }: { from?: string; to?: string }): DateRange {
	return {
		from: from ? new Date(from) : undefined,
		to: to ? new Date(to) : undefined,
	};
}

export abstract class AdminAnalyticsService {
	static async overview(query: { from?: string; to?: string }) {
		return AdminAnalyticsRepository.findOverview(toRange(query));
	}

	static async categories(query: { from?: string; to?: string }) {
		const rows = await AdminAnalyticsRepository.findCategoryDistribution(
			toRange(query),
		);
		return rows.map((row) => ({ ...row, count: Number(row.count) }));
	}

	static async statuses(query: { from?: string; to?: string }) {
		const rows = await AdminAnalyticsRepository.findStatusDistribution(
			toRange(query),
		);
		const byStatus = new Map(rows.map((row) => [row.label, Number(row.count)]));
		return STATUSES.map((label) => ({ label, count: byStatus.get(label) ?? 0 }));
	}

	static async topics(query: { from?: string; to?: string }) {
		const rows = await AdminAnalyticsRepository.findTopicResults(
			TOPIC_RESULT_LIMIT,
			toRange(query),
		);
		return rows.map((row) => ({
			...row,
			aspirationCount: Number(row.aspirationCount),
		}));
	}

	static async activity(query: { limit?: number }) {
		const rows = await AdminAnalyticsRepository.findActivity(
			query.limit ?? ACTIVITY_LIMIT,
		);
		return rows.map((row) => ({
			...row,
			createdAt: row.createdAt.toISOString(),
		}));
	}

	static async frequency(query: { from?: string; to?: string }) {
		const rows = await AdminAnalyticsRepository.findFrequency(toRange(query));
		return rows.map((row) => ({
			date: row.date,
			submitted: Number(row.submitted),
		}));
	}
}
