import { createFileRoute } from "@tanstack/react-router";
import {
	getPublishedAspirations,
	SearchPage,
	toApiQuery,
	validateSearch,
} from "#/features/aspiration";

export const Route = createFileRoute("/_app/aspirations/")({
	validateSearch,
	loaderDeps: ({ search }) => search,
	loader: async ({ deps }) => {
		const result = await getPublishedAspirations(toApiQuery(deps));
		if (!result.ok) throw new Error(result.message);
		return { list: result.data, search: deps };
	},
	component: JelajahiPage,
});

function JelajahiPage() {
	const { list, search } = Route.useLoaderData();
	return <SearchPage list={list} search={search} />;
}
