import { Elysia } from "elysia";
import { requireSession } from "../auth";
import { AdminAnalyticsModel } from "./model";
import { AdminAnalyticsService } from "./service";

export const adminAnalytics = new Elysia({ prefix: "/admin/analytics" })
	.use(requireSession("admin", "admin"))
	.get("/overview", ({ query }) => AdminAnalyticsService.overview(query), {
		query: AdminAnalyticsModel.rangeQuery,
		response: {
			200: AdminAnalyticsModel.overview,
			401: AdminAnalyticsModel.message,
			403: AdminAnalyticsModel.message,
		},
	})
	.get("/categories", ({ query }) => AdminAnalyticsService.categories(query), {
		query: AdminAnalyticsModel.rangeQuery,
		response: {
			200: AdminAnalyticsModel.categories,
			401: AdminAnalyticsModel.message,
			403: AdminAnalyticsModel.message,
		},
	})
	.get("/statuses", ({ query }) => AdminAnalyticsService.statuses(query), {
		query: AdminAnalyticsModel.rangeQuery,
		response: {
			200: AdminAnalyticsModel.statuses,
			401: AdminAnalyticsModel.message,
			403: AdminAnalyticsModel.message,
		},
	})
	.get("/topics", ({ query }) => AdminAnalyticsService.topics(query), {
		query: AdminAnalyticsModel.rangeQuery,
		response: {
			200: AdminAnalyticsModel.topics,
			401: AdminAnalyticsModel.message,
			403: AdminAnalyticsModel.message,
		},
	})
	.get("/frequency", ({ query }) => AdminAnalyticsService.frequency(query), {
		query: AdminAnalyticsModel.rangeQuery,
		response: {
			200: AdminAnalyticsModel.frequency,
			401: AdminAnalyticsModel.message,
			403: AdminAnalyticsModel.message,
		},
	})
	.get("/activity", ({ query }) => AdminAnalyticsService.activity(query), {
		query: AdminAnalyticsModel.activityQuery,
		response: {
			200: AdminAnalyticsModel.activity,
			401: AdminAnalyticsModel.message,
			403: AdminAnalyticsModel.message,
		},
	});
