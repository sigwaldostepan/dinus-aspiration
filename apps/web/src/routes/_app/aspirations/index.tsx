import { createFileRoute } from "@tanstack/react-router";
import {
	publishedAspirationsQuery,
	SearchPage,
	toApiQuery,
	validateSearch,
} from "#/features/aspiration";

export const Route = createFileRoute("/_app/aspirations/")({
	validateSearch,
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		const list = await context.queryClient.ensureQueryData(
			publishedAspirationsQuery(toApiQuery(deps)),
		);
		return { list, search: deps };
	},
	component: JelajahiPage,
});

function JelajahiPage() {
	const { list, search } = Route.useLoaderData();
	return <SearchPage list={list} search={search} />;
}
