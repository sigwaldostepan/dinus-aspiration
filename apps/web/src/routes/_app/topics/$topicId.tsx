import { createFileRoute } from "@tanstack/react-router";
import {
	getTopicDetail,
	TopicDetailPage,
	validateTopicSearch,
} from "#/features/topics";

export const Route = createFileRoute("/_app/topics/$topicId")({
	validateSearch: validateTopicSearch,
	loaderDeps: ({ search }) => search,
	loader: async ({ params, deps }) => {
		const result = await getTopicDetail(params.topicId, deps.period, deps.date);
		if (!result.ok) throw new Error(result.message);
		return { topic: result.data, search: deps };
	},
	component: TopicDetailRoutePage,
});

function TopicDetailRoutePage() {
	const { topic, search } = Route.useLoaderData();
	return <TopicDetailPage topic={topic} search={search} />;
}
