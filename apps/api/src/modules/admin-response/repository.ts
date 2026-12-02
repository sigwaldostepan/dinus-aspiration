import {
	and,
	asc,
	avg,
	count,
	desc,
	eq,
	ilike,
	isNotNull,
	isNull,
	ne,
	or,
	type SQL,
	sql,
} from "drizzle-orm";
import { db } from "../../infra/database/database";
import {
	aspirationCategories,
	aspirationComments,
	aspirationStatusHistory,
	aspirationVotes,
	aspirations,
	users,
} from "../../infra/database/schema";
import type { AdminResponseListQuery, ResponseTab } from "./model";

const published = ne(aspirations.handlingStatus, "rejected");

const unanswered = or(
	isNull(aspirations.handlingStatus),
	eq(aspirations.handlingStatus, "accepted"),
) as SQL;

const tabConditions: Record<Exclude<ResponseTab, "all">, SQL> = {
	unanswered,
	under_review: eq(aspirations.handlingStatus, "under_review"),
	in_progress: eq(aspirations.handlingStatus, "in_progress"),
	completed: eq(aspirations.handlingStatus, "completed"),
};

const supportCount = sql<number>`(select count(*)::int from ${aspirationVotes} where ${aspirationVotes.aspirationId} = ${aspirations.id})`;
const commentCount = sql<number>`(select count(*)::int from ${aspirationComments} where ${aspirationComments.aspirationId} = ${aspirations.id})`;

export abstract class AdminResponseRepository {
	static async list(query: AdminResponseListQuery) {
		const page = query.page ?? 1;
		const pageSize = query.pageSize ?? 10;

		const conditions = [
			published,
			query.q ? ilike(aspirations.title, `%${query.q}%`) : undefined,
			query.categoryId ? eq(aspirations.categoryId, query.categoryId) : undefined,
			query.tab && query.tab !== "all" ? tabConditions[query.tab] : undefined,
		].filter((condition) => condition !== undefined);

		const where = and(...conditions);

		const [rows, [totalRow], [counts]] = await Promise.all([
			db
				.select({
					id: aspirations.id,
					title: aspirations.title,
					isAnonymous: aspirations.isAnonymous,
					handlingStatus: aspirations.handlingStatus,
					officialResponseAt: aspirations.officialResponseAt,
					publishedAt: aspirations.publishedAt,
					createdAt: aspirations.createdAt,
					updatedAt: aspirations.updatedAt,
					category: {
						id: aspirationCategories.id,
						name: aspirationCategories.name,
						slug: aspirationCategories.slug,
					},
					authorName: users.name,
					supportCount,
					commentCount,
				})
				.from(aspirations)
				.innerJoin(
					aspirationCategories,
					eq(aspirationCategories.id, aspirations.categoryId),
				)
				.innerJoin(users, eq(users.id, aspirations.userId))
				.where(where)
				.orderBy(
					query.sort === "oldest"
						? asc(aspirations.publishedAt)
						: desc(aspirations.publishedAt),
					asc(aspirations.id),
				)
				.limit(pageSize)
				.offset((page - 1) * pageSize),
			db.select({ total: count() }).from(aspirations).where(where),
			db
				.select({
					all: count(),
					unanswered: sql<number>`(count(*) filter (where ${unanswered}))::int`,
					under_review: sql<number>`(count(*) filter (where ${tabConditions.under_review}))::int`,
					in_progress: sql<number>`(count(*) filter (where ${tabConditions.in_progress}))::int`,
					completed: sql<number>`(count(*) filter (where ${tabConditions.completed}))::int`,
				})
				.from(aspirations)
				.where(published),
		]);

		return { rows, total: totalRow.total, counts };
	}

	static findCategoryOptions() {
		return db
			.select({ id: aspirationCategories.id, name: aspirationCategories.name })
			.from(aspirationCategories)
			.orderBy(
				asc(aspirationCategories.sortOrder),
				asc(aspirationCategories.name),
			);
	}

	static async summary() {
		const [[counts], [average]] = await Promise.all([
			db
				.select({
					publishedCount: count(),
					pendingCount: sql<number>`(count(*) filter (where ${unanswered}))::int`,
					oldestPendingAt: sql<Date | null>`min(${aspirations.publishedAt}) filter (where ${unanswered})`.mapWith(
						(value: string | Date | null) =>
							value === null ? null : new Date(value),
					),
					under_review: sql<number>`(count(*) filter (where ${tabConditions.under_review}))::int`,
					in_progress: sql<number>`(count(*) filter (where ${tabConditions.in_progress}))::int`,
					completed: sql<number>`(count(*) filter (where ${tabConditions.completed}))::int`,
				})
				.from(aspirations)
				.where(published),
			db
				.select({
					days: avg(
						sql`extract(epoch from (${aspirations.officialResponseAt} - ${aspirations.publishedAt})) / 86400`,
					),
				})
				.from(aspirations)
				.where(
					and(
						published,
						isNotNull(aspirations.officialResponseAt),
						isNotNull(aspirations.publishedAt),
					),
				),
		]);

		return { counts, averageDays: average?.days ?? null };
	}

	static findRecentActivity(limit: number) {
		return db
			.select({
				id: aspirationStatusHistory.id,
				aspirationId: aspirationStatusHistory.aspirationId,
				aspirationTitle: aspirations.title,
				handlingStatus: aspirationStatusHistory.handlingStatus,
				officialResponse: aspirationStatusHistory.officialResponse,
				actorName: users.name,
				createdAt: aspirationStatusHistory.createdAt,
			})
			.from(aspirationStatusHistory)
			.innerJoin(
				aspirations,
				eq(aspirations.id, aspirationStatusHistory.aspirationId),
			)
			.leftJoin(users, eq(users.id, aspirationStatusHistory.actorId))
			.orderBy(desc(aspirationStatusHistory.createdAt))
			.limit(limit);
	}
}
