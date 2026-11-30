import { api } from "#/lib/api";
import type { AspirationFilters, AspirationList } from "./types";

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
