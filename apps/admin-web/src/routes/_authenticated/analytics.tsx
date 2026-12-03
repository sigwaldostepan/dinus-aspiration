import { createFileRoute } from "@tanstack/react-router";
import {
	AnalyticsPage,
	getAnalyticsOverview,
	getCategoryDistribution,
	getFrequency,
	getStatusDistribution,
	getTopicResults,
} from "#/features/analytics";

type AnalyticsSearch = { from?: string; to?: string };

export const Route = createFileRoute("/_authenticated/analytics")({
	validateSearch: (search: Record<string, unknown>): AnalyticsSearch => ({
		from: typeof search.from === "string" ? search.from : undefined,
		to: typeof search.to === "string" ? search.to : undefined,
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ deps }) => {
		const [overview, categories, statuses, topics, frequency] =
			await Promise.all([
				getAnalyticsOverview(deps),
				getCategoryDistribution(deps),
				getStatusDistribution(deps),
				getTopicResults(deps),
				getFrequency(deps),
			]);
		if (!overview.ok) throw new Error(overview.message);
		if (!categories.ok) throw new Error(categories.message);
		if (!statuses.ok) throw new Error(statuses.message);
		if (!topics.ok) throw new Error(topics.message);
		if (!frequency.ok) throw new Error(frequency.message);
		return {
			overview: overview.data,
			categories: categories.data,
			statuses: statuses.data,
			topics: topics.data,
			frequency: frequency.data,
		};
	},
	component: AnalyticsRoutePage,
});

function AnalyticsRoutePage() {
	const data = Route.useLoaderData();
	const search = Route.useSearch();
	return <AnalyticsPage {...data} range={search} />;
}
