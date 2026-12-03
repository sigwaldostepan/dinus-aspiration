import { queryOptions, useQuery } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import {
	getAspirationComments,
	getAspirationDetail,
	getAspirationResponses,
	getCategories,
	getMyAspirations,
	getPublishedAspirations,
} from "./api";

export const aspirationKeys = {
	all: ["aspirations"] as const,
	categories: () => [...aspirationKeys.all, "categories"] as const,
	mine: () => [...aspirationKeys.all, "mine"] as const,
	published: (query: string) =>
		[...aspirationKeys.all, "published", query] as const,
	detail: (id: string) => [...aspirationKeys.all, "detail", id] as const,
	comments: (id: string) => [...aspirationKeys.all, "comments", id] as const,
	responses: (id: string) => [...aspirationKeys.all, "responses", id] as const,
};

export function categoriesQuery() {
	return queryOptions({
		queryKey: aspirationKeys.categories(),
		queryFn: () => unwrap(getCategories()),
	});
}

export function myAspirationsQuery() {
	return queryOptions({
		queryKey: aspirationKeys.mine(),
		queryFn: () => unwrap(getMyAspirations()),
	});
}

export function publishedAspirationsQuery(query: URLSearchParams) {
	const key = query.toString();
	return queryOptions({
		queryKey: aspirationKeys.published(key),
		queryFn: () => unwrap(getPublishedAspirations(new URLSearchParams(key))),
	});
}

export function aspirationDetailQuery(id: string) {
	return queryOptions({
		queryKey: aspirationKeys.detail(id),
		queryFn: () => unwrap(getAspirationDetail(id)),
	});
}

export function aspirationCommentsQuery(id: string) {
	return queryOptions({
		queryKey: aspirationKeys.comments(id),
		queryFn: () => unwrap(getAspirationComments(id)),
	});
}

export function aspirationResponsesQuery(id: string) {
	return queryOptions({
		queryKey: aspirationKeys.responses(id),
		queryFn: () => unwrap(getAspirationResponses(id)),
	});
}

export function useAspirationComments(id: string) {
	return useQuery(aspirationCommentsQuery(id));
}
