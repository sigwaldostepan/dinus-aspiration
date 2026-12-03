import { api } from "#/lib/api";
import type {
	DashboardOverview,
	DashboardRecent,
	DashboardStatus,
	DashboardTopic,
} from "./types";

export function getDashboardOverview() {
	return api<DashboardOverview>("/admin/analytics/overview");
}

export function getDashboardStatuses() {
	return api<DashboardStatus[]>("/admin/analytics/statuses");
}

export function getRecentAspirations(limit = 5) {
	return api<{ items: DashboardRecent[] }>(
		`/admin/aspirations?sort=newest&pageSize=${limit}`,
	);
}

export function getDashboardTopics() {
	return api<DashboardTopic[]>("/admin/analytics/topics");
}
