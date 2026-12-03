import { createFileRoute } from "@tanstack/react-router";
import {
	getTopTopics,
	TopicListPage,
	validateTopicSearch,
} from "#/features/topics";

export const Route = createFileRoute("/_app/topics/")({
	validateSearch: validateTopicSearch,
	loaderDeps: ({ search }) => search,
	loader: async ({ deps }) => {
		const result = await getTopTopics(deps.period, deps.date);
		if (!result.ok) throw new Error(result.message);
		return { list: result.data, search: deps };
	},
	component: TopicsPage,
});

function TopicsPage() {
	const { list, search } = Route.useLoaderData();
	return <TopicListPage list={list} search={search} />;
}
