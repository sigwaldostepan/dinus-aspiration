import { api } from "#/lib/api";
import type {
	AnalyticsOverview,
	AnalyticsRange,
	CategoryCount,
	FrequencyPoint,
	StatusCount,
	TopicResult,
} from "./types";

function rangeQuery({ from, to }: AnalyticsRange) {
	const params = new URLSearchParams();
	if (from) params.set("from", from);
	if (to) params.set("to", to);
	const query = params.toString();
	return query ? `?${query}` : "";
}

export function getAnalyticsOverview(range: AnalyticsRange) {
	return api<AnalyticsOverview>(
		`/admin/analytics/overview${rangeQuery(range)}`,
	);
}

export function getCategoryDistribution(range: AnalyticsRange) {
	return api<CategoryCount[]>(
		`/admin/analytics/categories${rangeQuery(range)}`,
	);
}

export function getStatusDistribution(range: AnalyticsRange) {
	return api<StatusCount[]>(`/admin/analytics/statuses${rangeQuery(range)}`);
}

export function getTopicResults(range: AnalyticsRange) {
	return api<TopicResult[]>(`/admin/analytics/topics${rangeQuery(range)}`);
}

export function getFrequency(range: AnalyticsRange) {
	return api<FrequencyPoint[]>(
		`/admin/analytics/frequency${rangeQuery(range)}`,
	);
}

export function updateTopicDescription(id: string, description: string) {
	return api<void>(`/admin/topics/${id}`, {
		method: "PATCH",
		body: JSON.stringify({ description }),
	});
}
