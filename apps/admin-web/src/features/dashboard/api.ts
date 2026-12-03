import { api } from "#/lib/api";
import type {
	DashboardActivity,
	DashboardOverview,
	DashboardRange,
	DashboardRecent,
	DashboardStatus,
	DashboardTopic,
} from "./types";

function rangeQuery(range?: DashboardRange) {
	if (!range) return "";
	const params = new URLSearchParams({ from: range.from, to: range.to });
	return `?${params.toString()}`;
}

export function getDashboardOverview(range?: DashboardRange) {
	return api<DashboardOverview>(
		`/admin/analytics/overview${rangeQuery(range)}`,
	);
}

export function getDashboardStatuses(range?: DashboardRange) {
	return api<DashboardStatus[]>(
		`/admin/analytics/statuses${rangeQuery(range)}`,
	);
}

export function getRecentAspirations(limit = 5) {
	return api<{ items: DashboardRecent[] }>(
		`/admin/aspirations?sort=newest&pageSize=${limit}`,
	);
}

export function getDashboardTopics(range?: DashboardRange) {
	return api<DashboardTopic[]>(`/admin/analytics/topics${rangeQuery(range)}`);
}

export function getDashboardActivity(limit = 5) {
	return api<DashboardActivity[]>(`/admin/analytics/activity?limit=${limit}`);
}
