import { createFileRoute } from "@tanstack/react-router";
import {
	CategoryManagementPage,
	categoryListQuery,
} from "#/features/category-management";

export const Route = createFileRoute("/_authenticated/categories")({
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(categoryListQuery()),
	component: CategoryManagementPage,
});
