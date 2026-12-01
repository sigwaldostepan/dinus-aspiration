import { createFileRoute } from "@tanstack/react-router";
import { AspirationDetailPage } from "#/features/aspiration-management";

export const Route = createFileRoute(
	"/_authenticated/aspirations_/$aspirationId",
)({
	component: AspirationDetailRoute,
});

function AspirationDetailRoute() {
	const { aspirationId } = Route.useParams();
	return <AspirationDetailPage aspirationId={aspirationId} />;
}
