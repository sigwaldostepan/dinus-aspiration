import { t, type UnwrapSchema } from "elysia";

const workerRunSchema = t.Object({
	id: t.String(),
	trigger: t.Union([t.Literal("cron"), t.Literal("http")]),
	status: t.Union([
		t.Literal("success"),
		t.Literal("partial"),
		t.Literal("failed"),
		t.Literal("skipped"),
	]),
	success: t.Boolean(),
	processed: t.Number(),
	failed: t.Number(),
	deferred: t.Number(),
	errorMessage: t.Nullable(t.String()),
	startedAt: t.String(),
	finishedAt: t.String(),
	durationMs: t.Number(),
});

export const TOPIC_PERIODS = ["week", "month"] as const;

export const AiTopicModel = {
	assignment: t.Object({
		topic: t.String({ minLength: 1, maxLength: 80 }),
		keywords: t.Array(t.String({ minLength: 1, maxLength: 40 }), {
			minItems: 3,
			maxItems: 5,
		}),
		description: t.String({ minLength: 1, maxLength: 500 }),
	}),
	query: t.Object({
		period: t.Union([t.Literal("week"), t.Literal("month")], {
			default: "week",
		}),
		date: t.Optional(t.String({ pattern: "^\\d{4}-\\d{2}-\\d{2}$" })),
	}),
	params: t.Object({ id: t.String({ format: "uuid" }) }),
	updateDescription: t.Object({
		description: t.String({ minLength: 1, maxLength: 500, pattern: "\\S" }),
	}),
	topicSummary: t.Object({
		id: t.String(),
		label: t.String(),
		keywords: t.Nullable(t.Array(t.String())),
		aspirationCount: t.Number(),
	}),
	list: t.Object({
		period: t.Object({
			type: t.Union([t.Literal("week"), t.Literal("month")]),
			start: t.String(),
			end: t.String(),
		}),
		trend: t.Nullable(t.Number()),
		summary: t.Object({
			analyzedCount: t.Number(),
			topicCount: t.Number(),
			dominantKeywordCount: t.Number(),
			updatedAt: t.Nullable(t.String()),
		}),
		items: t.Array(
			t.Object({
				id: t.String(),
				label: t.String(),
				keywords: t.Nullable(t.Array(t.String())),
				aspirationCount: t.Number(),
				rank: t.Number(),
				trend: t.Nullable(t.Number()),
			}),
		),
		previous: t.Object({
			period: t.Object({
				type: t.Union([t.Literal("week"), t.Literal("month")]),
				start: t.String(),
				end: t.String(),
			}),
			items: t.Array(
				t.Object({
					id: t.String(),
					label: t.String(),
					keywords: t.Nullable(t.Array(t.String())),
					aspirationCount: t.Number(),
					rank: t.Number(),
				}),
			),
		}),
	}),
	detail: t.Object({
		id: t.String(),
		label: t.String(),
		description: t.Nullable(t.String()),
		keywords: t.Nullable(t.Array(t.String())),
		period: t.Object({
			type: t.Union([t.Literal("week"), t.Literal("month")]),
			start: t.String(),
			end: t.String(),
		}),
		stats: t.Object({
			aspirationCount: t.Number(),
			totalSupport: t.Number(),
		}),
		aspirations: t.Array(
			t.Object({
				id: t.String(),
				title: t.String(),
				publishedAt: t.String(),
				supportCount: t.Number(),
			}),
		),
	}),
	message: t.Object({ message: t.String() }),
	triggerResponse: t.Object({
		status: t.Union([t.Literal("accepted"), t.Literal("skipped")]),
	}),
	workerRun: workerRunSchema,
	workerStatusResponse: t.Object({
		running: t.Boolean(),
		lastRun: t.Nullable(workerRunSchema),
		lastExecutedRun: t.Nullable(workerRunSchema),
	}),
} as const;

export type TopicQuery = UnwrapSchema<typeof AiTopicModel.query>;
