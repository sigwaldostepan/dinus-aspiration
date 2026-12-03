import {
	keepPreviousData,
	queryOptions,
	useQuery,
} from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import { getResponseActivity, getResponseSummary, listResponses } from "./api";
import type { ResponseFilters } from "./types";

export const responseKeys = {
	all: ["admin-responses"] as const,
	list: (filters: ResponseFilters) =>
		[...responseKeys.all, "list", filters] as const,
	summary: () => [...responseKeys.all, "summary"] as const,
	activity: (limit: number) =>
		[...responseKeys.all, "activity", limit] as const,
};

export function responseListQuery(filters: ResponseFilters) {
	return queryOptions({
		queryKey: responseKeys.list(filters),
		queryFn: () => unwrap(listResponses(filters)),
		placeholderData: keepPreviousData,
	});
}

export function responseSummaryQuery() {
	return queryOptions({
		queryKey: responseKeys.summary(),
		queryFn: () => unwrap(getResponseSummary()),
	});
}

export function responseActivityQuery(limit = 5) {
	return queryOptions({
		queryKey: responseKeys.activity(limit),
		queryFn: () => unwrap(getResponseActivity(limit)),
	});
}

export function useResponseList(filters: ResponseFilters) {
	return useQuery(responseListQuery(filters));
}

export function useResponseSidePanels() {
	const summary = useQuery(responseSummaryQuery());
	const activity = useQuery(responseActivityQuery(5));
	return { summary: summary.data ?? null, activity: activity.data ?? [] };
}
