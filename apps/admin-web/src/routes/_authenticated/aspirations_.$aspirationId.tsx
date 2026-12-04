import { createFileRoute } from "@tanstack/react-router";
import {
	AspirationDetailPage,
	aspirationDetailQuery,
} from "#/features/aspiration-management";

export const Route = createFileRoute(
	"/_authenticated/aspirations_/$aspirationId",
)({
	head: () => ({
		meta: [{ title: "Detail Aspirasi | Admin Dinus Aspiration" }],
	}),
	loader: ({ context, params }) =>
		context.queryClient.ensureQueryData(
			aspirationDetailQuery(params.aspirationId),
		),
	component: AspirationDetailRoute,
});

function AspirationDetailRoute() {
	const { aspirationId } = Route.useParams();
	return <AspirationDetailPage aspirationId={aspirationId} />;
}
