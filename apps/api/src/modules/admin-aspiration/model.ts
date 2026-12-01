import { t, type UnwrapSchema } from "elysia";

export const moderationStatus = t.Union([
	t.Literal("pending_moderation"),
	t.Literal("published"),
	t.Literal("rejected"),
]);

export const handlingStatus = t.Union([
	t.Literal("accepted"),
	t.Literal("under_review"),
	t.Literal("in_progress"),
	t.Literal("completed"),
]);

const category = t.Object({
	id: t.String(),
	name: t.String(),
	slug: t.String(),
});

const aspiration = t.Object({
	id: t.String(),
	title: t.String(),
	description: t.String(),
	category,
	authorName: t.Nullable(t.String()),
	isAnonymous: t.Boolean(),
	moderationStatus,
	handlingStatus: t.Nullable(handlingStatus),
	rejectionReason: t.Nullable(t.String()),
	createdAt: t.String(),
});

const detail = t.Object({
	id: t.String(),
	title: t.String(),
	description: t.String(),
	category,
	authorName: t.Nullable(t.String()),
	isAnonymous: t.Boolean(),
	moderationStatus,
	handlingStatus: t.Nullable(handlingStatus),
	rejectionReason: t.Nullable(t.String()),
	attachments: t.Array(
		t.Object({
			id: t.String(),
			name: t.String(),
			type: t.String(),
			size: t.Number(),
			url: t.String(),
		}),
	),
	officialResponse: t.Nullable(t.String()),
	officialResponseAt: t.Nullable(t.String()),
	createdAt: t.String(),
});

const counts = t.Object({
	all: t.Number(),
	pendingModeration: t.Number(),
	published: t.Number(),
	rejected: t.Number(),
});

export const AdminAspirationModel = {
	listQuery: t.Object({
		q: t.Optional(t.String({ maxLength: 120 })),
		categoryId: t.Optional(t.String({ format: "uuid" })),
		moderation: t.Optional(moderationStatus),
		handling: t.Optional(handlingStatus),
		sort: t.Optional(t.Union([t.Literal("newest"), t.Literal("oldest")])),
		page: t.Optional(t.Numeric({ minimum: 1 })),
		pageSize: t.Optional(t.Numeric({ minimum: 1, maximum: 50 })),
	}),
	list: t.Object({
		items: t.Array(aspiration),
		categories: t.Array(t.Object({ id: t.String(), name: t.String() })),
		total: t.Number(),
		page: t.Number(),
		pageSize: t.Number(),
		counts,
	}),
	detail,
	idParams: t.Object({ id: t.String({ format: "uuid" }) }),
	reject: t.Object({
		reason: t.String({ minLength: 1, maxLength: 1000, pattern: "\\S" }),
	}),
	handling: t.Object({ handlingStatus: handlingStatus }),
	officialResponse: t.Object({
		text: t.String({ minLength: 1, maxLength: 1000, pattern: "\\S" }),
	}),
	message: t.Object({ message: t.String() }),
} as const;

export type AdminAspirationListQuery = UnwrapSchema<
	typeof AdminAspirationModel.listQuery
>;

export type HandlingStatus = UnwrapSchema<typeof handlingStatus>;
