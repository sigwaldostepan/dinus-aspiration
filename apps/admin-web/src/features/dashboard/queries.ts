import { queryOptions, useQueries } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import {
	getDashboardActivity,
	getDashboardOverview,
	getDashboardStatuses,
	getDashboardTopics,
	getRecentAspirations,
} from "./api";
import type { DashboardData, DashboardRange } from "./types";

const LIMIT = 5;

export function dashboardQueries(range: DashboardRange) {
	return {
		overview: queryOptions({
			queryKey: ["dashboard", "overview", range],
			queryFn: () => unwrap(getDashboardOverview(range)),
		}),
		statuses: queryOptions({
			queryKey: ["dashboard", "statuses", range],
			queryFn: () => unwrap(getDashboardStatuses(range)),
		}),
		recent: queryOptions({
			queryKey: ["dashboard", "recent", LIMIT],
			queryFn: async () => (await unwrap(getRecentAspirations(LIMIT))).items,
		}),
		topics: queryOptions({
			queryKey: ["dashboard", "topics", range],
			queryFn: async () =>
				(await unwrap(getDashboardTopics(range))).slice(0, 10),
		}),
		activity: queryOptions({
			queryKey: ["dashboard", "activity", LIMIT],
			queryFn: () => unwrap(getDashboardActivity(LIMIT)),
		}),
	};
}

export function useDashboardData(range: DashboardRange) {
	const queries = dashboardQueries(range);
	const [overview, statuses, recent, topics, activity] = useQueries({
		queries: [
			queries.overview,
			queries.statuses,
			queries.recent,
			queries.topics,
			queries.activity,
		],
	});

	const data: DashboardData | undefined =
		overview.data &&
		statuses.data &&
		recent.data &&
		topics.data &&
		activity.data
			? {
					overview: overview.data,
					statuses: statuses.data,
					recent: recent.data,
					topics: topics.data,
					activity: activity.data,
				}
			: undefined;

	const error = [overview, statuses, recent, topics, activity].find(
		(query) => query.error,
	)?.error;

	return { data, error: error ? toMessage(error) : null };
}

function toMessage(error: Error) {
	return error.message || "Terjadi kesalahan. Coba lagi.";
}
