import { t, type UnwrapSchema } from "elysia";

const COMMENT_MAX_LENGTH = 1000;

const idParams = t.Object({ id: t.String({ format: "uuid" }) });

const handlingStatus = t.Union([
	t.Literal("none"),
	t.Literal("accepted"),
	t.Literal("under_review"),
	t.Literal("in_progress"),
	t.Literal("completed"),
]);

const author = t.Object({
	name: t.Nullable(t.String()),
	isAdmin: t.Boolean(),
});

const comment = t.Object({
	id: t.String(),
	parentId: t.Nullable(t.String()),
	body: t.String(),
	author,
	likeCount: t.Number(),
	likedByMe: t.Boolean(),
	createdAt: t.String(),
});

const timelineStep = t.Object({
	handlingStatus: t.Nullable(t.String()),
	officialResponse: t.Nullable(t.String()),
	createdAt: t.String(),
});

export const AspirationEngagementModel = {
	idParams,
	publishedQuery: t.Object({
		q: t.Optional(t.String({ maxLength: 120 })),
		categoryId: t.Optional(t.Union([t.String(), t.Array(t.String())])),
		handling: t.Optional(t.Union([handlingStatus, t.Array(handlingStatus)])),
		sort: t.Optional(
			t.Union([
				t.Literal("newest"),
				t.Literal("most_supported"),
				t.Literal("most_discussed"),
			]),
		),
		page: t.Optional(t.Numeric({ minimum: 1 })),
		pageSize: t.Optional(t.Numeric({ minimum: 1, maximum: 50 })),
	}),
	published: t.Object({
		items: t.Array(
			t.Object({
				id: t.String(),
				title: t.String(),
				description: t.String(),
				category: t.Object({
					id: t.String(),
					name: t.String(),
					slug: t.String(),
				}),
				author: t.Object({ name: t.Nullable(t.String()) }),
				isAnonymous: t.Boolean(),
				handlingStatus: t.Nullable(t.String()),
				publishedAt: t.Nullable(t.String()),
				voteCount: t.Number(),
				commentCount: t.Number(),
			}),
		),
		categories: t.Array(
			t.Object({ id: t.String(), name: t.String(), total: t.Number() }),
		),
		total: t.Number(),
		page: t.Number(),
		pageSize: t.Number(),
	}),
	commentParams: t.Object({ commentId: t.String({ format: "uuid" }) }),
	createComment: t.Object({
		body: t.String({
			minLength: 1,
			maxLength: COMMENT_MAX_LENGTH,
			pattern: "\\S",
		}),
		parentId: t.Optional(t.String({ format: "uuid" })),
		isAnonymous: t.Optional(t.Boolean()),
	}),
	detail: t.Object({
		id: t.String(),
		title: t.String(),
		description: t.String(),
		category: t.Object({ id: t.String(), name: t.String(), slug: t.String() }),
		author,
		isAnonymous: t.Boolean(),
		handlingStatus: t.Nullable(t.String()),
		officialResponse: t.Nullable(t.String()),
		officialResponseAt: t.Nullable(t.String()),
		publishedAt: t.Nullable(t.String()),
		attachments: t.Array(
			t.Object({
				id: t.String(),
				name: t.String(),
				type: t.String(),
				size: t.Number(),
				url: t.String(),
			}),
		),
		voteCount: t.Number(),
		supportedByMe: t.Boolean(),
		commentCount: t.Number(),
		timeline: t.Array(timelineStep),
		createdAt: t.String(),
	}),
	comments: t.Array(comment),
	voteState: t.Object({ voteCount: t.Number(), supportedByMe: t.Boolean() }),
	commentLikeState: t.Object({ likeCount: t.Number(), likedByMe: t.Boolean() }),
	responses: t.Array(timelineStep),
	message: t.Object({ message: t.String() }),
} as const;

export type CreateCommentInput = UnwrapSchema<
	typeof AspirationEngagementModel.createComment
>;
