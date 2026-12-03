import { t } from "elysia";

const count = t.Object({
	label: t.String(),
	count: t.Number(),
});

export const AdminAnalyticsModel = {
	rangeQuery: t.Object({
		from: t.Optional(t.String({ format: "date-time" })),
		to: t.Optional(t.String({ format: "date-time" })),
	}),
	activityQuery: t.Object({
		limit: t.Optional(t.Numeric({ minimum: 1, maximum: 20 })),
	}),
	activity: t.Array(
		t.Object({
			id: t.String(),
			aspirationId: t.String(),
			title: t.String(),
			handlingStatus: t.Nullable(t.String()),
			actorName: t.Nullable(t.String()),
			createdAt: t.String(),
		}),
	),
	frequency: t.Array(
		t.Object({
			date: t.String(),
			submitted: t.Number(),
		}),
	),
	overview: t.Object({
		totalAspirations: t.Number(),
		publishedAspirations: t.Number(),
		totalTopics: t.Number(),
	}),
	categories: t.Array(
		t.Object({
			id: t.String(),
			name: t.String(),
			count: t.Number(),
		}),
	),
	statuses: t.Array(count),
	topics: t.Array(
		t.Object({
			id: t.String(),
			label: t.String(),
			description: t.Nullable(t.String()),
			aspirationCount: t.Number(),
		}),
	),
	message: t.Object({ message: t.String() }),
} as const;
