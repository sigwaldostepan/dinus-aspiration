import { describe, expect, mock, test } from "bun:test";

mock.module("#/lib/api", () => ({
	api: async () => ({ ok: true, data: undefined }),
	unwrap: async (promise: Promise<{ ok: boolean; data?: unknown; message?: string }>) => {
		const result = await promise;
		if (!result.ok) throw new Error(result.message);
		return result.data;
	},
	ApiError: class extends Error {},
	errorMessage: (error: unknown) =>
		error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi.",
}));

const feature = await import("./index");

describe("aspiration-management public API", () => {
	test("exports the list and detail pages as components", () => {
		expect(typeof feature.AspirationManagementPage).toBe("function");
		expect(typeof feature.AspirationDetailPage).toBe("function");
	});

	test("aspirationListQuery is keyed by the filters", () => {
		const filters = { q: "kampus", page: 2 };
		const options = feature.aspirationListQuery(filters);

		expect(options.queryKey).toEqual(["admin-aspirations", "list", filters]);
		expect(options.placeholderData).toBeDefined();
	});

	test("aspirationDetailQuery is keyed by the aspiration id", () => {
		const options = feature.aspirationDetailQuery("aspirasi-1");

		expect(options.queryKey).toEqual(["admin-aspirations", "detail", "aspirasi-1"]);
	});
});
