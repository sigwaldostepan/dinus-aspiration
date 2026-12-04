import { createFileRoute } from "@tanstack/react-router";
import { AspirationManagementPage } from "#/features/aspiration-management";

export const Route = createFileRoute("/_authenticated/aspirations")({
	head: () => ({
		meta: [{ title: "Manajemen Aspirasi | Admin Dinus Aspiration" }],
	}),
	component: AspirationManagementPage,
});
