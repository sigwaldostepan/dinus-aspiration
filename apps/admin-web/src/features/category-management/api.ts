import { api } from "#/lib/api";
import type { AdminCategory, CategoryInput } from "./types";

export function listCategories() {
	return api<AdminCategory[]>("/admin/categories");
}

export function createCategory(input: CategoryInput) {
	return api<AdminCategory>("/admin/categories", {
		method: "POST",
		body: JSON.stringify(input),
	});
}

export function updateCategory(id: string, input: CategoryInput) {
	return api<AdminCategory>(`/admin/categories/${id}`, {
		method: "PATCH",
		body: JSON.stringify(input),
	});
}

export function setCategoryActive(id: string, active: boolean) {
	return api<void>(`/admin/categories/${id}/active`, {
		method: "PATCH",
		body: JSON.stringify({ active }),
	});
}

export function deleteCategory(id: string) {
	return api<void>(`/admin/categories/${id}`, { method: "DELETE" });
}

export function mergeCategories(sourceId: string, targetId: string) {
	return api<{ moved: number }>(`/admin/categories/${sourceId}/merge`, {
		method: "POST",
		body: JSON.stringify({ targetId }),
	});
}
