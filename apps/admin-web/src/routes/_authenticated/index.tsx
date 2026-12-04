import { createFileRoute } from "@tanstack/react-router";
import {
	currentMonth,
	DashboardScreen,
	dashboardQueries,
	monthRange,
	parseMonth,
} from "#/features/dashboard";

export const Route = createFileRoute("/_authenticated/")({
	head: () => ({
		meta: [{ title: "Dashboard | Admin Dinus Aspiration" }],
	}),
	validateSearch: (search: Record<string, unknown>): { month?: string } => ({
		month: parseMonth(search.month),
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		const month = deps.month ?? currentMonth();
		const range = monthRange(month);
		const queries = dashboardQueries(range);
		const { queryClient } = context;
		await Promise.all([
			queryClient.ensureQueryData(queries.overview),
			queryClient.ensureQueryData(queries.statuses),
			queryClient.ensureQueryData(queries.recent),
			queryClient.ensureQueryData(queries.topics),
			queryClient.ensureQueryData(queries.activity),
		]);
		return { month, range };
	},
	component: Dashboard,
});

function Dashboard() {
	const { month, range } = Route.useLoaderData();
	return <DashboardScreen month={month} range={range} />;
}
