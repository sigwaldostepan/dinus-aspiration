import { t, type UnwrapSchema } from "elysia";

export const responseTab = t.Union([
	t.Literal("all"),
	t.Literal("unanswered"),
	t.Literal("under_review"),
	t.Literal("in_progress"),
	t.Literal("completed"),
]);

const category = t.Object({
	id: t.String(),
	name: t.String(),
	slug: t.String(),
});

const responseItem = t.Object({
	id: t.String(),
	title: t.String(),
	category,
	authorName: t.Nullable(t.String()),
	isAnonymous: t.Boolean(),
	handlingStatus: t.Nullable(t.String()),
	officialResponseAt: t.Nullable(t.String()),
	publishedAt: t.Nullable(t.String()),
	createdAt: t.String(),
	updatedAt: t.String(),
	supportCount: t.Number(),
	commentCount: t.Number(),
});

const tabCounts = t.Object({
	all: t.Number(),
	unanswered: t.Number(),
	under_review: t.Number(),
	in_progress: t.Number(),
	completed: t.Number(),
});

export const AdminResponseModel = {
	listQuery: t.Object({
		q: t.Optional(t.String({ maxLength: 120 })),
		categoryId: t.Optional(t.String({ format: "uuid" })),
		tab: t.Optional(responseTab),
		sort: t.Optional(t.Union([t.Literal("newest"), t.Literal("oldest")])),
		page: t.Optional(t.Numeric({ minimum: 1 })),
		pageSize: t.Optional(t.Numeric({ minimum: 1, maximum: 50 })),
	}),
	list: t.Object({
		items: t.Array(responseItem),
		categories: t.Array(t.Object({ id: t.String(), name: t.String() })),
		total: t.Number(),
		page: t.Number(),
		pageSize: t.Number(),
		counts: tabCounts,
	}),
	summary: t.Object({
		pendingCount: t.Number(),
		oldestPendingAt: t.Nullable(t.String()),
		averageResponseDays: t.Nullable(t.Number()),
		publishedCount: t.Number(),
		statusCounts: t.Object({
			under_review: t.Number(),
			in_progress: t.Number(),
			completed: t.Number(),
		}),
	}),
	activityQuery: t.Object({
		limit: t.Optional(t.Numeric({ minimum: 1, maximum: 20 })),
	}),
	activity: t.Array(
		t.Object({
			id: t.String(),
			aspirationId: t.String(),
			aspirationTitle: t.String(),
			handlingStatus: t.Nullable(t.String()),
			officialResponse: t.Nullable(t.String()),
			actorName: t.Nullable(t.String()),
			createdAt: t.String(),
		}),
	),
	message: t.Object({ message: t.String() }),
} as const;

export type AdminResponseListQuery = UnwrapSchema<
	typeof AdminResponseModel.listQuery
>;

export type ResponseTab = UnwrapSchema<typeof responseTab>;
