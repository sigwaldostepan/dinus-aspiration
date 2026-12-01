import { api } from "#/lib/api";
import type {
	AspirationDetail,
	AspirationFilters,
	AspirationList,
	HandlingStatus,
} from "./types";

export function getAspiration(id: string) {
	return api<AspirationDetail>(`/admin/aspirations/${id}`);
}

export function listAspirations(filters: AspirationFilters) {
	const params = new URLSearchParams();
	if (filters.q) params.set("q", filters.q);
	if (filters.categoryId) params.set("categoryId", filters.categoryId);
	if (filters.moderation) params.set("moderation", filters.moderation);
	if (filters.handling) params.set("handling", filters.handling);
	if (filters.sort) params.set("sort", filters.sort);
	if (filters.page) params.set("page", String(filters.page));
	if (filters.pageSize) params.set("pageSize", String(filters.pageSize));

	const query = params.toString();
	return api<AspirationList>(`/admin/aspirations${query ? `?${query}` : ""}`);
}

export function approveAspiration(id: string) {
	return api<void>(`/admin/aspirations/${id}/approve`, { method: "POST" });
}

export function rejectAspiration(id: string, reason: string) {
	return api<void>(`/admin/aspirations/${id}/reject`, {
		method: "POST",
		body: JSON.stringify({ reason }),
	});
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
