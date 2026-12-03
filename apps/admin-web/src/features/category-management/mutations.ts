import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import {
	createCategory,
	deleteCategory,
	mergeCategories,
	setCategoryActive,
	updateCategory,
} from "./api";
import { categoryKeys } from "./queries";
import type { CategoryInput } from "./types";

function useInvalidateCategories() {
	const queryClient = useQueryClient();
	return () => queryClient.invalidateQueries({ queryKey: categoryKeys.all });
}

export function useCreateCategoryMutation() {
	const invalidate = useInvalidateCategories();
	return useMutation({
		mutationFn: (input: CategoryInput) => unwrap(createCategory(input)),
		onSuccess: invalidate,
	});
}

export function useUpdateCategoryMutation() {
	const invalidate = useInvalidateCategories();
	return useMutation({
		mutationFn: ({ id, input }: { id: string; input: CategoryInput }) =>
			unwrap(updateCategory(id, input)),
		onSuccess: invalidate,
	});
}

export function useToggleCategoryMutation() {
	const invalidate = useInvalidateCategories();
	return useMutation({
		mutationFn: ({ id, active }: { id: string; active: boolean }) =>
			unwrap(setCategoryActive(id, active)),
		onSuccess: invalidate,
	});
}

export function useDeleteCategoryMutation() {
	const invalidate = useInvalidateCategories();
	return useMutation({
		mutationFn: (id: string) => unwrap(deleteCategory(id)),
		onSuccess: invalidate,
	});
}

export function useMergeCategoriesMutation() {
	const invalidate = useInvalidateCategories();
	return useMutation({
		mutationFn: ({
			sourceId,
			targetId,
		}: {
			sourceId: string;
			targetId: string;
		}) => unwrap(mergeCategories(sourceId, targetId)),
		onSuccess: invalidate,
	});
}
