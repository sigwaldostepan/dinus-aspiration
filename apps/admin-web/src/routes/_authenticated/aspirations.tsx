import { createFileRoute } from "@tanstack/react-router";
import { AspirationManagementPage } from "#/features/aspiration-management";

type AspirationSearch = { moderation?: "pending_moderation" };

export const Route = createFileRoute("/_authenticated/aspirations")({
	validateSearch: (search: Record<string, unknown>): AspirationSearch => ({
		moderation:
			search.moderation === "pending_moderation"
				? "pending_moderation"
				: undefined,
	}),
	component: AspirationsPage,
});

function AspirationsPage() {
	const { moderation } = Route.useSearch();
	return <AspirationManagementPage initialModeration={moderation} />;
}
