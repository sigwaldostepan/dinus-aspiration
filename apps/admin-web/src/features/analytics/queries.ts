import { queryOptions, useQueries } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import {
	getAnalyticsOverview,
	getCategoryDistribution,
	getFrequency,
	getStatusDistribution,
	getTopicResults,
} from "./api";
import type { AnalyticsRange } from "./types";

export const analyticsKeys = {
	all: ["analytics"] as const,
};

export function analyticsQueries(range: AnalyticsRange) {
	return {
		overview: queryOptions({
			queryKey: [...analyticsKeys.all, "overview", range],
			queryFn: () => unwrap(getAnalyticsOverview(range)),
		}),
		categories: queryOptions({
			queryKey: [...analyticsKeys.all, "categories", range],
			queryFn: () => unwrap(getCategoryDistribution(range)),
		}),
		statuses: queryOptions({
			queryKey: [...analyticsKeys.all, "statuses", range],
			queryFn: () => unwrap(getStatusDistribution(range)),
		}),
		topics: queryOptions({
			queryKey: [...analyticsKeys.all, "topics", range],
			queryFn: () => unwrap(getTopicResults(range)),
		}),
		frequency: queryOptions({
			queryKey: [...analyticsKeys.all, "frequency", range],
			queryFn: () => unwrap(getFrequency(range)),
		}),
	};
}

export function useAnalyticsData(range: AnalyticsRange) {
	const queries = analyticsQueries(range);
	const [overview, categories, statuses, topics, frequency] = useQueries({
		queries: [
			queries.overview,
			queries.categories,
			queries.statuses,
			queries.topics,
			queries.frequency,
		],
	});

	if (
		!overview.data ||
		!categories.data ||
		!statuses.data ||
		!topics.data ||
		!frequency.data
	)
		return undefined;

	return {
		overview: overview.data,
		categories: categories.data,
		statuses: statuses.data,
		topics: topics.data,
		frequency: frequency.data,
	};
}
