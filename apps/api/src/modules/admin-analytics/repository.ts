import { and, asc, count, desc, eq, gte, lt, sql, type SQL } from "drizzle-orm";
import { db } from "../../infra/database/database";
import {
	aiTopics,
	aspirationCategories,
	aspirations,
	aspirationStatusHistory,
	aspirationTopics,
	users,
} from "../../infra/database/schema";

export type DateRange = { from?: Date; to?: Date };

function inRange({ from, to }: DateRange): SQL | undefined {
	const conditions = [
		from ? gte(aspirations.createdAt, from) : undefined,
		to ? lt(aspirations.createdAt, to) : undefined,
	].filter((condition) => condition !== undefined);
	return conditions.length ? and(...conditions) : undefined;
}

export abstract class AdminAnalyticsRepository {
	static async findOverview(range: DateRange) {
		const [row] = await db
			.select({
				totalAspirations: count(),
				publishedAspirations: sql<number>`(count(*) filter (where ${aspirations.publishedAt} is not null and ${aspirations.handlingStatus} <> 'rejected'))::int`,
			})
			.from(aspirations)
			.where(inRange(range));

		const [topics] = await db.select({ total: count() }).from(aiTopics);

		return {
			totalAspirations: row.totalAspirations,
			publishedAspirations: row.publishedAspirations,
			totalTopics: topics.total,
		};
	}

	static findCategoryDistribution(range: DateRange) {
		return db
			.select({
				id: aspirationCategories.id,
				name: aspirationCategories.name,
				count: count(aspirations.id),
			})
			.from(aspirationCategories)
			.leftJoin(
				aspirations,
				and(
					eq(aspirations.categoryId, aspirationCategories.id),
					inRange(range),
				),
			)
			.groupBy(aspirationCategories.id, aspirationCategories.name)
			.orderBy(
				asc(aspirationCategories.sortOrder),
				asc(aspirationCategories.name),
			);
	}

	static findStatusDistribution(range: DateRange) {
		return db
			.select({
				label: aspirations.handlingStatus,
				count: count(),
			})
			.from(aspirations)
			.where(inRange(range))
			.groupBy(aspirations.handlingStatus);
	}

	static findTopicResults(limit: number, range: DateRange) {
		return db
			.select({
				id: aiTopics.id,
				label: aiTopics.label,
				description: aiTopics.description,
				aspirationCount: count(aspirations.id),
			})
			.from(aiTopics)
			.leftJoin(aspirationTopics, eq(aspirationTopics.topicId, aiTopics.id))
			.leftJoin(
				aspirations,
				and(eq(aspirations.id, aspirationTopics.aspirationId), inRange(range)),
			)
			.groupBy(aiTopics.id, aiTopics.label, aiTopics.description)
			.orderBy(desc(count(aspirations.id)), asc(aiTopics.label))
			.limit(limit);
	}

	static findActivity(limit: number) {
		return db
			.select({
				id: aspirationStatusHistory.id,
				aspirationId: aspirationStatusHistory.aspirationId,
				title: aspirations.title,
				handlingStatus: aspirationStatusHistory.handlingStatus,
				actorName: users.name,
				createdAt: aspirationStatusHistory.createdAt,
			})
			.from(aspirationStatusHistory)
			.innerJoin(
				aspirations,
				eq(aspirations.id, aspirationStatusHistory.aspirationId),
			)
			.leftJoin(users, eq(users.id, aspirationStatusHistory.actorId))
			.orderBy(
				desc(aspirationStatusHistory.createdAt),
				desc(aspirationStatusHistory.id),
			)
			.limit(limit);
	}

	static findFrequency(range: DateRange) {
		const day = sql<string>`to_char(date_trunc('day', ${aspirations.createdAt}), 'YYYY-MM-DD')`;
		return db
			.select({
				date: day,
				submitted: count(),
			})
			.from(aspirations)
			.where(inRange(range))
			.groupBy(day)
			.orderBy(asc(day));
	}
}
