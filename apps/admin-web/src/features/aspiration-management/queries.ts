import {
	keepPreviousData,
	queryOptions,
	useQuery,
} from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import { getAspiration, listAspirations } from "./api";
import type { AspirationFilters } from "./types";

export const aspirationKeys = {
	all: ["admin-aspirations"] as const,
	lists: () => [...aspirationKeys.all, "list"] as const,
	list: (filters: AspirationFilters) =>
		[...aspirationKeys.lists(), filters] as const,
	details: () => [...aspirationKeys.all, "detail"] as const,
	detail: (id: string) => [...aspirationKeys.details(), id] as const,
};

export function aspirationListQuery(filters: AspirationFilters) {
	return queryOptions({
		queryKey: aspirationKeys.list(filters),
		queryFn: () => unwrap(listAspirations(filters)),
		placeholderData: keepPreviousData,
	});
}

export function aspirationDetailQuery(id: string) {
	return queryOptions({
		queryKey: aspirationKeys.detail(id),
		queryFn: () => unwrap(getAspiration(id)),
	});
}

export function useAspirationList(filters: AspirationFilters) {
	return useQuery(aspirationListQuery(filters));
}

export function useAspirationDetail(id: string) {
	return useQuery(aspirationDetailQuery(id));
}
