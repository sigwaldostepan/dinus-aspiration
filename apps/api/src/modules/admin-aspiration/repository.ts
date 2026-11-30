import { and, asc, count, desc, eq, ilike, sql } from "drizzle-orm";
import { db } from "../../infra/database/database";
import {
	aspirationCategories,
	aspirations,
	users,
} from "../../infra/database/schema";
import type { AdminAspirationListQuery } from "./model";

export abstract class AdminAspirationRepository {
	static async list(query: AdminAspirationListQuery) {
		const page = query.page ?? 1;
		const pageSize = query.pageSize ?? 10;

		const conditions = [
			query.q ? ilike(aspirations.title, `%${query.q}%`) : undefined,
			query.categoryId
				? eq(aspirations.categoryId, query.categoryId)
				: undefined,
			query.moderation
				? eq(aspirations.moderationStatus, query.moderation)
				: undefined,
			query.handling
				? eq(aspirations.handlingStatus, query.handling)
				: undefined,
		].filter((condition) => condition !== undefined);

		const where = conditions.length ? and(...conditions) : undefined;

		const [rows, [totalRow], [counts]] = await Promise.all([
			db
				.select({
					aspiration: {
						id: aspirations.id,
						title: aspirations.title,
						description: aspirations.description,
						isAnonymous: aspirations.isAnonymous,
						moderationStatus: aspirations.moderationStatus,
						handlingStatus: aspirations.handlingStatus,
						rejectionReason: aspirations.rejectionReason,
						createdAt: aspirations.createdAt,
					},
					category: {
						id: aspirationCategories.id,
						name: aspirationCategories.name,
						slug: aspirationCategories.slug,
					},
					authorName: users.name,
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
						? asc(aspirations.createdAt)
						: desc(aspirations.createdAt),
					asc(aspirations.id),
				)
				.limit(pageSize)
				.offset((page - 1) * pageSize),
			db.select({ total: count() }).from(aspirations).where(where),
			db
				.select({
					all: count(),
					pendingModeration: sql<number>`(count(*) filter (where ${aspirations.moderationStatus} = 'pending_moderation'))::int`,
					published: sql<number>`(count(*) filter (where ${aspirations.moderationStatus} = 'published'))::int`,
					rejected: sql<number>`(count(*) filter (where ${aspirations.moderationStatus} = 'rejected'))::int`,
					needsReview: sql<number>`(count(*) filter (where ${aspirations.moderationStatus} = 'needs_review'))::int`,
				})
				.from(aspirations),
		]);

		return { rows, total: totalRow.total, counts };
	}

	static findCategoryOptions() {
		return db
			.select({ id: aspirationCategories.id, name: aspirationCategories.name })
			.from(aspirationCategories)
			.orderBy(asc(aspirationCategories.sortOrder), asc(aspirationCategories.name));
	}

	static async approve(id: string) {
		const rows = await db
			.update(aspirations)
			.set({
				moderationStatus: "published",
				rejectionReason: null,
				updatedAt: new Date(),
			})
			.where(eq(aspirations.id, id))
			.returning({ id: aspirations.id });
		return rows.length > 0;
	}

	static async reject(id: string, reason: string) {
		const rows = await db
			.update(aspirations)
			.set({
				moderationStatus: "rejected",
				rejectionReason: reason,
				updatedAt: new Date(),
			})
			.where(eq(aspirations.id, id))
			.returning({ id: aspirations.id });
		return rows.length > 0;
	}
}
