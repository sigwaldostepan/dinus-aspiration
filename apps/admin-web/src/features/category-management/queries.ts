import { queryOptions, useQuery } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import { listCategories } from "./api";

export const categoryKeys = {
	all: ["admin-categories"] as const,
};

export function categoryListQuery() {
	return queryOptions({
		queryKey: categoryKeys.all,
		queryFn: () => unwrap(listCategories()),
	});
}

export function useCategoryList() {
	return useQuery(categoryListQuery());
}
