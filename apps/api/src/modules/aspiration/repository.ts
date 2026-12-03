import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "../../infra/database/database";
import {
	aspirationAttachments,
	aspirationCategories,
	aspirationComments,
	aspirations,
	aspirationVotes,
} from "../../infra/database/schema";

export abstract class AspirationRepository {
	static findActiveCategories() {
		return db
			.select({
				id: aspirationCategories.id,
				name: aspirationCategories.name,
				slug: aspirationCategories.slug,
			})
			.from(aspirationCategories)
			.where(eq(aspirationCategories.active, true))
			.orderBy(asc(aspirationCategories.sortOrder));
	}

	static async findActiveCategory(id: string) {
		const [row] = await db
			.select({
				id: aspirationCategories.id,
				name: aspirationCategories.name,
				slug: aspirationCategories.slug,
			})
			.from(aspirationCategories)
			.where(
				and(eq(aspirationCategories.id, id), eq(aspirationCategories.active, true)),
			)
			.limit(1);
		return row ?? null;
	}

	static createWithAttachments(values: {
		id: string;
		userId: string;
		categoryId: string;
		title: string;
		description: string;
		isAnonymous: boolean;
		attachments: {
			id: string;
			storageKey: string;
			originalName: string;
			mimeType: string;
			sizeBytes: number;
		}[];
	}) {
		return db.transaction(async (tx) => {
			const [aspiration] = await tx
				.insert(aspirations)
				.values({
					id: values.id,
					userId: values.userId,
					categoryId: values.categoryId,
					title: values.title,
					description: values.description,
					isAnonymous: values.isAnonymous,
					handlingStatus: "accepted",
					publishedAt: new Date(),
				})
				.returning();

			if (values.attachments.length)
				await tx.insert(aspirationAttachments).values(
					values.attachments.map((item) => ({
						...item,
						aspirationId: aspiration.id,
					})),
				);

			return { aspiration };
		});
	}

	static async findOwnedAttachment(id: string, userId: string) {
		const [row] = await db
			.select({ attachment: aspirationAttachments })
			.from(aspirationAttachments)
			.innerJoin(
				aspirations,
				eq(aspirations.id, aspirationAttachments.aspirationId),
			)
			.where(
				and(eq(aspirationAttachments.id, id), eq(aspirations.userId, userId)),
			)
			.limit(1);
		return row?.attachment ?? null;
	}

	static markAttachmentUploaded(id: string) {
		return db
			.update(aspirationAttachments)
			.set({ uploadedAt: new Date() })
			.where(eq(aspirationAttachments.id, id));
	}

	static async findMine(userId: string) {
		const rows = await db
			.select({
				aspiration: aspirations,
				category: {
					id: aspirationCategories.id,
					name: aspirationCategories.name,
					slug: aspirationCategories.slug,
				},
			})
			.from(aspirations)
			.innerJoin(
				aspirationCategories,
				eq(aspirationCategories.id, aspirations.categoryId),
			)
			.where(eq(aspirations.userId, userId))
			.orderBy(desc(aspirations.createdAt));

		const ids = rows.map((row) => row.aspiration.id);
		const attachments = ids.length
			? await db
					.select()
					.from(aspirationAttachments)
					.where(inArray(aspirationAttachments.aspirationId, ids))
			: [];
		const votes = ids.length
			? await db
					.select({
						aspirationId: aspirationVotes.aspirationId,
						total: count(),
					})
					.from(aspirationVotes)
					.where(inArray(aspirationVotes.aspirationId, ids))
					.groupBy(aspirationVotes.aspirationId)
			: [];
		const comments = ids.length
			? await db
					.select({
						aspirationId: aspirationComments.aspirationId,
						total: count(),
					})
					.from(aspirationComments)
					.where(inArray(aspirationComments.aspirationId, ids))
					.groupBy(aspirationComments.aspirationId)
			: [];

		return rows.map((row) => ({
			...row,
			attachments: attachments.filter(
				(item) => item.aspirationId === row.aspiration.id && item.uploadedAt,
			),
			voteCount:
				votes.find((item) => item.aspirationId === row.aspiration.id)?.total ??
				0,
			commentCount:
				comments.find((item) => item.aspirationId === row.aspiration.id)
					?.total ?? 0,
		}));
	}
}
