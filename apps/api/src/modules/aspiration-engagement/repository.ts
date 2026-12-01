import {
	and,
	asc,
	count,
	desc,
	eq,
	ilike,
	inArray,
	isNotNull,
	isNull,
	or,
	type SQL,
	sql,
} from "drizzle-orm";
import { db } from "../../infra/database/database";
import {
	aspirationAttachments,
	aspirationCategories,
	aspirationCommentLikes,
	aspirationComments,
	aspirationStatusHistory,
	aspirations,
	aspirationVotes,
	users,
} from "../../infra/database/schema";

export type PublishedListQuery = {
	q?: string;
	categoryIds: string[];
	handling: (
		| "none"
		| "accepted"
		| "under_review"
		| "in_progress"
		| "completed"
	)[];
	sort: "newest" | "most_supported" | "most_discussed";
	page: number;
	pageSize: number;
};

const voteTotals = db
	.select({
		aspirationId: aspirationVotes.aspirationId,
		total: count().as("vote_total"),
	})
	.from(aspirationVotes)
	.groupBy(aspirationVotes.aspirationId)
	.as("vote_totals");

const commentTotals = db
	.select({
		aspirationId: aspirationComments.aspirationId,
		total: count().as("comment_total"),
	})
	.from(aspirationComments)
	.groupBy(aspirationComments.aspirationId)
	.as("comment_totals");

function handlingFilter(handling: PublishedListQuery["handling"]) {
	const statuses = handling.filter((value) => value !== "none");
	const conditions = [
		handling.includes("none") ? isNull(aspirations.handlingStatus) : undefined,
		statuses.length ? inArray(aspirations.handlingStatus, statuses) : undefined,
	];
	return or(...conditions);
}

export abstract class AspirationEngagementRepository {
	static async listPublished(query: PublishedListQuery) {
		const conditions: (SQL | undefined)[] = [
			eq(aspirations.moderationStatus, "published"),
			query.q ? ilike(aspirations.title, `%${query.q}%`) : undefined,
			query.categoryIds.length
				? inArray(aspirations.categoryId, query.categoryIds)
				: undefined,
			query.handling.length ? handlingFilter(query.handling) : undefined,
		];
		const where = and(...conditions);

		const order =
			query.sort === "most_supported"
				? [
						desc(sql`coalesce(${voteTotals.total}, 0)`),
						desc(aspirations.publishedAt),
					]
				: query.sort === "most_discussed"
					? [
							desc(sql`coalesce(${commentTotals.total}, 0)`),
							desc(aspirations.publishedAt),
						]
					: [desc(aspirations.publishedAt)];

		const [rows, [totalRow]] = await Promise.all([
			db
				.select({
					id: aspirations.id,
					title: aspirations.title,
					description: aspirations.description,
					isAnonymous: aspirations.isAnonymous,
					handlingStatus: aspirations.handlingStatus,
					publishedAt: aspirations.publishedAt,
					category: {
						id: aspirationCategories.id,
						name: aspirationCategories.name,
						slug: aspirationCategories.slug,
					},
					authorName: users.name,
					voteCount: sql<number>`coalesce(${voteTotals.total}, 0)::int`,
					commentCount: sql<number>`coalesce(${commentTotals.total}, 0)::int`,
				})
				.from(aspirations)
				.innerJoin(
					aspirationCategories,
					eq(aspirationCategories.id, aspirations.categoryId),
				)
				.innerJoin(users, eq(users.id, aspirations.userId))
				.leftJoin(voteTotals, eq(voteTotals.aspirationId, aspirations.id))
				.leftJoin(commentTotals, eq(commentTotals.aspirationId, aspirations.id))
				.where(where)
				.orderBy(...order, asc(aspirations.id))
				.limit(query.pageSize)
				.offset((query.page - 1) * query.pageSize),
			db.select({ total: count() }).from(aspirations).where(where),
		]);

		return { rows, total: totalRow.total };
	}

	static async countByCategory() {
		return db
			.select({
				id: aspirationCategories.id,
				name: aspirationCategories.name,
				total: count(aspirations.id),
			})
			.from(aspirationCategories)
			.leftJoin(
				aspirations,
				and(
					eq(aspirations.categoryId, aspirationCategories.id),
					eq(aspirations.moderationStatus, "published"),
				),
			)
			.where(eq(aspirationCategories.active, true))
			.groupBy(aspirationCategories.id, aspirationCategories.name)
			.orderBy(asc(aspirationCategories.sortOrder));
	}

	static async findPublished(id: string) {
		const [row] = await db
			.select({
				aspiration: aspirations,
				category: {
					id: aspirationCategories.id,
					name: aspirationCategories.name,
					slug: aspirationCategories.slug,
				},
				authorName: users.name,
				authorRole: users.role,
			})
			.from(aspirations)
			.innerJoin(
				aspirationCategories,
				eq(aspirationCategories.id, aspirations.categoryId),
			)
			.innerJoin(users, eq(users.id, aspirations.userId))
			.where(
				and(
					eq(aspirations.id, id),
					eq(aspirations.moderationStatus, "published"),
				),
			)
			.limit(1);
		return row ?? null;
	}

	static async findAttachments(aspirationId: string) {
		return db
			.select()
			.from(aspirationAttachments)
			.where(
				and(
					eq(aspirationAttachments.aspirationId, aspirationId),
					isNotNull(aspirationAttachments.uploadedAt),
				),
			)
			.orderBy(asc(aspirationAttachments.createdAt));
	}

	static async findTimeline(aspirationId: string) {
		return db
			.select({
				handlingStatus: aspirationStatusHistory.handlingStatus,
				officialResponse: aspirationStatusHistory.officialResponse,
				createdAt: aspirationStatusHistory.createdAt,
			})
			.from(aspirationStatusHistory)
			.where(eq(aspirationStatusHistory.aspirationId, aspirationId))
			.orderBy(asc(aspirationStatusHistory.createdAt));
	}

	static async countVotes(aspirationId: string) {
		const [row] = await db
			.select({ total: count() })
			.from(aspirationVotes)
			.where(eq(aspirationVotes.aspirationId, aspirationId));
		return row.total;
	}

	static async hasVote(aspirationId: string, userId: string) {
		const [row] = await db
			.select({ userId: aspirationVotes.userId })
			.from(aspirationVotes)
			.where(
				and(
					eq(aspirationVotes.aspirationId, aspirationId),
					eq(aspirationVotes.userId, userId),
				),
			)
			.limit(1);
		return Boolean(row);
	}

	static async toggleVote(aspirationId: string, userId: string) {
		return db.transaction(async (tx) => {
			const deleted = await tx
				.delete(aspirationVotes)
				.where(
					and(
						eq(aspirationVotes.aspirationId, aspirationId),
						eq(aspirationVotes.userId, userId),
					),
				)
				.returning({ userId: aspirationVotes.userId });

			if (deleted.length === 0)
				await tx
					.insert(aspirationVotes)
					.values({ aspirationId, userId })
					.onConflictDoNothing();

			return deleted.length === 0;
		});
	}

	static async countComments(aspirationId: string) {
		const [row] = await db
			.select({ total: count() })
			.from(aspirationComments)
			.where(eq(aspirationComments.aspirationId, aspirationId));
		return row.total;
	}

	static async findComment(commentId: string) {
		const [row] = await db
			.select({
				id: aspirationComments.id,
				aspirationId: aspirationComments.aspirationId,
				parentId: aspirationComments.parentId,
			})
			.from(aspirationComments)
			.where(eq(aspirationComments.id, commentId))
			.limit(1);
		return row ?? null;
	}

	static async findComments(
		aspirationId: string,
		viewerId: string | undefined,
	) {
		const rows = await db
			.select({
				id: aspirationComments.id,
				parentId: aspirationComments.parentId,
				body: aspirationComments.body,
				isAnonymous: aspirationComments.isAnonymous,
				createdAt: aspirationComments.createdAt,
				authorName: users.name,
				authorRole: users.role,
			})
			.from(aspirationComments)
			.innerJoin(users, eq(users.id, aspirationComments.userId))
			.where(eq(aspirationComments.aspirationId, aspirationId))
			.orderBy(asc(aspirationComments.createdAt));

		const ids = rows.map((row) => row.id);
		const likes = ids.length
			? await db
					.select({
						commentId: aspirationCommentLikes.commentId,
						userId: aspirationCommentLikes.userId,
					})
					.from(aspirationCommentLikes)
					.where(inArray(aspirationCommentLikes.commentId, ids))
			: [];

		return rows.map((row) => {
			const commentLikes = likes.filter((like) => like.commentId === row.id);
			return {
				...row,
				likeCount: commentLikes.length,
				likedByMe: viewerId
					? commentLikes.some((like) => like.userId === viewerId)
					: false,
			};
		});
	}

	static async insertComment(values: {
		aspirationId: string;
		userId: string;
		parentId: string | undefined;
		body: string;
		isAnonymous: boolean;
	}) {
		const [row] = await db
			.insert(aspirationComments)
			.values(values)
			.returning({ id: aspirationComments.id });
		return row;
	}

	static async toggleCommentLike(commentId: string, userId: string) {
		return db.transaction(async (tx) => {
			const deleted = await tx
				.delete(aspirationCommentLikes)
				.where(
					and(
						eq(aspirationCommentLikes.commentId, commentId),
						eq(aspirationCommentLikes.userId, userId),
					),
				)
				.returning({ userId: aspirationCommentLikes.userId });

			if (deleted.length === 0)
				await tx
					.insert(aspirationCommentLikes)
					.values({ commentId, userId })
					.onConflictDoNothing();

			const [{ likeCount }] = await tx
				.select({ likeCount: count() })
				.from(aspirationCommentLikes)
				.where(eq(aspirationCommentLikes.commentId, commentId));

			return { likeCount, likedByMe: deleted.length === 0 };
		});
	}

	static async findResponses(aspirationId: string) {
		return db
			.select({
				handlingStatus: aspirationStatusHistory.handlingStatus,
				officialResponse: aspirationStatusHistory.officialResponse,
				createdAt: aspirationStatusHistory.createdAt,
			})
			.from(aspirationStatusHistory)
			.where(
				and(
					eq(aspirationStatusHistory.aspirationId, aspirationId),
					isNotNull(aspirationStatusHistory.officialResponse),
				),
			)
			.orderBy(sql`${aspirationStatusHistory.createdAt} desc`);
	}
}
