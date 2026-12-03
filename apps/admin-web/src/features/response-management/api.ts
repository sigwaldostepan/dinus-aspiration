import { api } from "#/lib/api";
import type {
	HandlingStatus,
	ResponseActivity,
	ResponseFilters,
	ResponseList,
	ResponseSummary,
} from "./types";

export function listResponses(filters: ResponseFilters) {
	const params = new URLSearchParams();
	if (filters.q) params.set("q", filters.q);
	if (filters.categoryId) params.set("categoryId", filters.categoryId);
	if (filters.tab) params.set("tab", filters.tab);
	if (filters.sort) params.set("sort", filters.sort);
	if (filters.page) params.set("page", String(filters.page));
	if (filters.pageSize) params.set("pageSize", String(filters.pageSize));

	const query = params.toString();
	return api<ResponseList>(`/admin/responses${query ? `?${query}` : ""}`);
}

export function getResponseSummary() {
	return api<ResponseSummary>("/admin/responses/summary");
}

export function getResponseActivity(limit = 5) {
	return api<ResponseActivity[]>(`/admin/responses/activity?limit=${limit}`);
}

export function updateHandling(id: string, handlingStatus: HandlingStatus) {
	return api<void>(`/admin/aspirations/${id}/handling`, {
		method: "PATCH",
		body: JSON.stringify({ handlingStatus }),
	});
}

export function saveOfficialResponse(id: string, text: string) {
	return api<void>(`/admin/aspirations/${id}/response`, {
		method: "PUT",
		body: JSON.stringify({ text }),
	});
}
