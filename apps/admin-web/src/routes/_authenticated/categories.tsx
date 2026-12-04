import { createFileRoute } from "@tanstack/react-router";
import {
	CategoryManagementPage,
	categoryListQuery,
} from "#/features/category-management";

export const Route = createFileRoute("/_authenticated/categories")({
	head: () => ({
		meta: [{ title: "Manajemen Kategori | Admin Dinus Aspiration" }],
	}),
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(categoryListQuery()),
	component: CategoryManagementPage,
});
