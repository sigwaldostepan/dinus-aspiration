import { createFileRoute } from "@tanstack/react-router";
import {
	TopicListPage,
	topicListQuery,
	validateTopicSearch,
} from "#/features/topics";

export const Route = createFileRoute("/_app/topics/")({
	head: () => ({
		meta: [{ title: "Topik Populer | Dinus Aspiration" }],
	}),
	validateSearch: validateTopicSearch,
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		const list = await context.queryClient.ensureQueryData(
			topicListQuery(deps.period, deps.date),
		);
		return { list, search: deps };
	},
	component: TopicsPage,
});

function TopicsPage() {
	const { list, search } = Route.useLoaderData();
	return <TopicListPage list={list} search={search} />;
}
