import type { AdminResponseListQuery } from "./model";
import { AdminResponseRepository } from "./repository";

function maskName(name: string) {
	return name
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.map((part) =>
			part.length === 1
				? `${part}*`
				: part[0] + "*".repeat(part.length - 2) + part.slice(-1),
		)
		.join(" ");
}

export abstract class AdminResponseService {
	static async list(query: AdminResponseListQuery) {
		const [{ rows, total, counts }, categories] = await Promise.all([
			AdminResponseRepository.list(query),
			AdminResponseRepository.findCategoryOptions(),
		]);

		return {
			items: rows.map((row) => ({
				id: row.id,
				title: row.title,
				category: row.category,
				authorName: row.isAnonymous ? null : maskName(row.authorName),
				isAnonymous: row.isAnonymous,
				handlingStatus: row.handlingStatus,
				officialResponseAt: row.officialResponseAt?.toISOString() ?? null,
				publishedAt: row.publishedAt?.toISOString() ?? null,
				createdAt: row.createdAt.toISOString(),
				updatedAt: row.updatedAt.toISOString(),
				supportCount: row.supportCount,
				commentCount: row.commentCount,
			})),
			categories,
			total,
			page: query.page ?? 1,
			pageSize: query.pageSize ?? 10,
			counts: {
				all: counts.all,
				unanswered: counts.unanswered,
				under_review: counts.under_review,
				in_progress: counts.in_progress,
				completed: counts.completed,
			},
		};
	}

	static async summary() {
		const { counts, averageDays } = await AdminResponseRepository.summary();

		return {
			pendingCount: counts.pendingCount,
			oldestPendingAt: counts.oldestPendingAt?.toISOString() ?? null,
			averageResponseDays:
				averageDays === null
					? null
					: Math.round(Number(averageDays) * 10) / 10,
			publishedCount: counts.publishedCount,
			statusCounts: {
				under_review: counts.under_review,
				in_progress: counts.in_progress,
				completed: counts.completed,
			},
		};
	}

	static async activity(limit: number) {
		const rows = await AdminResponseRepository.findRecentActivity(limit);

		return rows.map((row) => ({
			id: row.id,
			aspirationId: row.aspirationId,
			aspirationTitle: row.aspirationTitle,
			handlingStatus: row.handlingStatus,
			officialResponse: row.officialResponse,
			actorName: row.actorName ? maskName(row.actorName) : null,
			createdAt: row.createdAt.toISOString(),
		}));
	}
}
