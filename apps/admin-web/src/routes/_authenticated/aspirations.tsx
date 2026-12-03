import { createFileRoute } from "@tanstack/react-router";
import { AspirationManagementPage } from "#/features/aspiration-management";

export const Route = createFileRoute("/_authenticated/aspirations")({
	component: AspirationManagementPage,
});
