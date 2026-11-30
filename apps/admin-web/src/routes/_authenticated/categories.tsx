import { createFileRoute } from "@tanstack/react-router";
import { CategoryManagementPage } from "#/features/category-management";

export const Route = createFileRoute("/_authenticated/categories")({
	component: CategoryManagementPage,
});
