import { and, asc, count, desc, eq, ilike, isNotNull, sql } from "drizzle-orm";
import { db } from "../../infra/database/database";
import {
	aspirationAttachments,
	aspirationCategories,
	aspirationStatusHistory,
	aspirations,
	users,
} from "../../infra/database/schema";
import type { AdminAspirationListQuery, HandlingStatus } from "./model";

export abstract class AdminAspirationRepository {
	static async findDetail(id: string) {
		const [row] = await db
			.select({
				aspiration: aspirations,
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
			.where(eq(aspirations.id, id))
			.limit(1);

		if (!row) return null;

		const attachments = await db
			.select()
			.from(aspirationAttachments)
			.where(
				and(
					eq(aspirationAttachments.aspirationId, id),
					isNotNull(aspirationAttachments.uploadedAt),
				),
			)
			.orderBy(asc(aspirationAttachments.createdAt));

		return { ...row, attachments };
	}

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
				})
				.from(aspirations),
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

	static async approve(id: string) {
		const now = new Date();
		const rows = await db
			.update(aspirations)
			.set({
				moderationStatus: "published",
				rejectionReason: null,
				publishedAt: now,
				handlingStatus: "accepted",
				updatedAt: now,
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
				publishedAt: null,
				handlingStatus: null,
				updatedAt: new Date(),
			})
			.where(eq(aspirations.id, id))
			.returning({ id: aspirations.id });
		return rows.length > 0;
	}

	static async findModerationStatus(id: string) {
		const [row] = await db
			.select({ moderationStatus: aspirations.moderationStatus })
			.from(aspirations)
			.where(eq(aspirations.id, id))
			.limit(1);
		return row?.moderationStatus ?? null;
	}

	static async updateHandling(
		id: string,
		handlingStatus: HandlingStatus,
		actorId: string,
	) {
		return db.transaction(async (tx) => {
			const rows = await tx
				.update(aspirations)
				.set({ handlingStatus, updatedAt: new Date() })
				.where(eq(aspirations.id, id))
				.returning({ id: aspirations.id });
			if (rows.length === 0) return false;

			await tx
				.insert(aspirationStatusHistory)
				.values({ aspirationId: id, handlingStatus, actorId });
			return true;
		});
	}

	static async updateOfficialResponse(id: string, text: string, actorId: string) {
		const now = new Date();
		return db.transaction(async (tx) => {
			const rows = await tx
				.update(aspirations)
				.set({
					officialResponse: text,
					officialResponseAt: now,
					updatedAt: now,
				})
				.where(eq(aspirations.id, id))
				.returning({
					id: aspirations.id,
					handlingStatus: aspirations.handlingStatus,
				});
			if (rows.length === 0) return false;

			await tx.insert(aspirationStatusHistory).values({
				aspirationId: id,
				handlingStatus: rows[0].handlingStatus,
				officialResponse: text,
				actorId,
			});
			return true;
		});
	}
}
