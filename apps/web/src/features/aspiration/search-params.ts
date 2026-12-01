import type { SearchHandling, SearchParams, SearchSort } from "./types";

const SORTS: SearchSort[] = ["newest", "most_supported", "most_discussed"];
const HANDLINGS: SearchHandling[] = [
	"none",
	"accepted",
	"under_review",
	"in_progress",
	"completed",
];

function toList(value: unknown): string[] {
	const values = Array.isArray(value) ? value : [value];
	return values.filter(
		(item): item is string => typeof item === "string" && item.length > 0,
	);
}

export function validateSearch(search: Record<string, unknown>): SearchParams {
	const q = typeof search.q === "string" ? search.q.trim().slice(0, 120) : "";
	const categoryId = toList(search.categoryId);
	const handling = toList(search.handling).filter(
		(value): value is SearchHandling =>
			HANDLINGS.includes(value as SearchHandling),
	);
	const page = Number(search.page);

	return {
		q: q || undefined,
		categoryId: categoryId.length ? categoryId : undefined,
		handling: handling.length ? handling : undefined,
		sort: SORTS.includes(search.sort as SearchSort)
			? (search.sort as SearchSort)
			: undefined,
		page: Number.isInteger(page) && page > 1 ? page : undefined,
	};
}

export function toApiQuery(params: SearchParams): URLSearchParams {
	const query = new URLSearchParams();
	if (params.q) query.set("q", params.q);
	for (const id of params.categoryId ?? []) query.append("categoryId", id);
	for (const status of params.handling ?? []) query.append("handling", status);
	if (params.sort) query.set("sort", params.sort);
	if (params.page) query.set("page", String(params.page));
	return query;
}
