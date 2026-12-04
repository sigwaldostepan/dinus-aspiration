import { createFileRoute } from "@tanstack/react-router";
import type { AnalyticsRange } from "#/features/analytics";
import { AnalyticsPage, analyticsQueries } from "#/features/analytics";

type AnalyticsSearch = AnalyticsRange;

export const Route = createFileRoute("/_authenticated/analytics")({
	head: () => ({
		meta: [{ title: "Analitik | Admin Dinus Aspiration" }],
	}),
	validateSearch: (search: Record<string, unknown>): AnalyticsSearch => ({
		from: typeof search.from === "string" ? search.from : undefined,
		to: typeof search.to === "string" ? search.to : undefined,
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		const queries = analyticsQueries(deps);
		const { queryClient } = context;
		await Promise.all([
			queryClient.ensureQueryData(queries.overview),
			queryClient.ensureQueryData(queries.categories),
			queryClient.ensureQueryData(queries.statuses),
			queryClient.ensureQueryData(queries.topics),
			queryClient.ensureQueryData(queries.frequency),
		]);
		return { range: deps };
	},
	component: AnalyticsRoutePage,
});

function AnalyticsRoutePage() {
	const { range } = Route.useLoaderData();
	return <AnalyticsPage range={range} />;
}
