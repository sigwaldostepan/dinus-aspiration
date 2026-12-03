import { createFileRoute } from "@tanstack/react-router";
import { ResponseManagementPage } from "#/features/response-management";

export const Route = createFileRoute("/_authenticated/responses")({
	component: ResponseManagementPage,
});
