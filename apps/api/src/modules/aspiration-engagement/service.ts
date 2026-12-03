import { status } from "elysia";
import { createDownloadUrl } from "../../infra/storage/s3";
import type { CreateCommentInput } from "./model";
import {
	AspirationEngagementRepository,
	type PublishedListQuery,
} from "./repository";

const NOT_FOUND = { message: "Aspirasi tidak ditemukan." } as const;
const COMMENT_NOT_FOUND = { message: "Komentar tidak ditemukan." } as const;
const REPLY_TO_REPLY = {
	message: "Balasan hanya dapat dibalas satu tingkat.",
} as const;
const COMMENT_OTHER_ASPIRATION = {
	message: "Komentar induk berasal dari aspirasi lain.",
} as const;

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

export abstract class AspirationEngagementService {
	static async listPublished(query: PublishedListQuery) {
		const [{ rows, total }, categories] = await Promise.all([
			AspirationEngagementRepository.listPublished(query),
			AspirationEngagementRepository.countByCategory(),
		]);

		return {
			items: rows.map((row) => ({
				id: row.id,
				title: row.title,
				description: row.description,
				category: row.category,
				author: {
					name: row.isAnonymous ? null : maskName(row.authorName),
				},
				isAnonymous: row.isAnonymous,
				handlingStatus: row.handlingStatus,
				publishedAt: row.publishedAt?.toISOString() ?? null,
				voteCount: row.voteCount,
				commentCount: row.commentCount,
			})),
			categories,
			total,
			page: query.page,
			pageSize: query.pageSize,
		};
	}

	static async detail(id: string, viewerId: string | undefined) {
		const row = await AspirationEngagementRepository.findPublished(id);
		if (!row) throw status(404, NOT_FOUND);

		const [attachments, voteCount, supportedByMe, commentCount, timeline] =
			await Promise.all([
				AspirationEngagementRepository.findAttachments(id),
				AspirationEngagementRepository.countVotes(id),
				viewerId ? AspirationEngagementRepository.hasVote(id, viewerId) : false,
				AspirationEngagementRepository.countComments(id),
				AspirationEngagementRepository.findTimeline(id),
			]);

		const officialResponses = timeline.filter((step) => step.officialResponse);
		const latestResponse = officialResponses.at(-1);

		return {
			id: row.aspiration.id,
			title: row.aspiration.title,
			description: row.aspiration.description,
			category: row.category,
			author: {
				name: row.aspiration.isAnonymous ? null : maskName(row.authorName),
				isAdmin: row.authorRole === "admin",
			},
			isAnonymous: row.aspiration.isAnonymous,
			handlingStatus: row.aspiration.handlingStatus,
			officialResponse: latestResponse?.officialResponse ?? null,
			officialResponseAt: latestResponse?.createdAt.toISOString() ?? null,
			publishedAt: row.aspiration.publishedAt?.toISOString() ?? null,
			attachments: await Promise.all(
				attachments.map(async (item) => ({
					id: item.id,
					name: item.originalName,
					type: item.mimeType,
					size: item.sizeBytes,
					url: await createDownloadUrl({
						key: item.storageKey,
						fileName: item.originalName,
					}),
				})),
			),
			voteCount,
			supportedByMe,
			commentCount,
			timeline: timeline.map((step) => ({
				handlingStatus: step.handlingStatus,
				officialResponse: step.officialResponse,
				createdAt: step.createdAt.toISOString(),
			})),
			createdAt: row.aspiration.createdAt.toISOString(),
		};
	}

	static async toggleVote(id: string, userId: string) {
		const row = await AspirationEngagementRepository.findPublished(id);
		if (!row) throw status(404, NOT_FOUND);

		const supportedByMe = await AspirationEngagementRepository.toggleVote(
			id,
			userId,
		);
		const voteCount = await AspirationEngagementRepository.countVotes(id);
		return { voteCount, supportedByMe };
	}

	static async listComments(id: string, viewerId: string | undefined) {
		const row = await AspirationEngagementRepository.findPublished(id);
		if (!row) throw status(404, NOT_FOUND);

		const rows = await AspirationEngagementRepository.findComments(
			id,
			viewerId,
		);
		return rows.map((comment) => ({
			id: comment.id,
			parentId: comment.parentId,
			body: comment.body,
			author: {
				name: comment.isAnonymous ? null : maskName(comment.authorName),
				isAdmin: comment.authorRole === "admin",
			},
			likeCount: comment.likeCount,
			likedByMe: comment.likedByMe,
			createdAt: comment.createdAt.toISOString(),
		}));
	}

	static async createComment(
		id: string,
		userId: string,
		input: CreateCommentInput,
	) {
		const row = await AspirationEngagementRepository.findPublished(id);
		if (!row) throw status(404, NOT_FOUND);

		if (input.parentId) {
			const parent = await AspirationEngagementRepository.findComment(
				input.parentId,
			);
			if (!parent) throw status(404, COMMENT_NOT_FOUND);
			if (parent.aspirationId !== id)
				throw status(422, COMMENT_OTHER_ASPIRATION);
			if (parent.parentId) throw status(422, REPLY_TO_REPLY);
		}

		const created = await AspirationEngagementRepository.insertComment({
			aspirationId: id,
			userId,
			parentId: input.parentId,
			body: input.body.trim(),
			isAnonymous: input.isAnonymous ?? false,
		});
		return { id: created.id };
	}

	static async toggleCommentLike(commentId: string, userId: string) {
		const comment = await AspirationEngagementRepository.findComment(commentId);
		if (!comment) throw status(404, COMMENT_NOT_FOUND);

		return AspirationEngagementRepository.toggleCommentLike(commentId, userId);
	}

	static async listResponses(id: string) {
		const row = await AspirationEngagementRepository.findPublished(id);
		if (!row) throw status(404, NOT_FOUND);

		const rows = await AspirationEngagementRepository.findResponses(id);
		return rows.map((step) => ({
			handlingStatus: step.handlingStatus,
			officialResponse: step.officialResponse,
			createdAt: step.createdAt.toISOString(),
		}));
	}
}
