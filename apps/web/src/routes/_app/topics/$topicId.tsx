import { createFileRoute } from "@tanstack/react-router";
import {
	TopicDetailPage,
	topicDetailQuery,
	validateTopicSearch,
} from "#/features/topics";

export const Route = createFileRoute("/_app/topics/$topicId")({
	head: () => ({
		meta: [{ title: "Detail Topik | Dinus Aspiration" }],
	}),
	validateSearch: validateTopicSearch,
	loaderDeps: ({ search }) => search,
	loader: async ({ context, params, deps }) => {
		const topic = await context.queryClient.ensureQueryData(
			topicDetailQuery(params.topicId, deps.period, deps.date),
		);
		return { topic, search: deps };
	},
	component: TopicDetailRoutePage,
});

function TopicDetailRoutePage() {
	const { topic, search } = Route.useLoaderData();
	return <TopicDetailPage topic={topic} search={search} />;
}
