import { createFileRoute } from "@tanstack/react-router";
import {
	DashboardPage,
	getDashboardOverview,
	getDashboardStatuses,
	getDashboardTopics,
	getRecentAspirations,
	MobileDashboard,
} from "#/features/dashboard";

export const Route = createFileRoute("/_authenticated/")({
	loader: async () => {
		const [overview, statuses, recent, topics] = await Promise.all([
			getDashboardOverview(),
			getDashboardStatuses(),
			getRecentAspirations(5),
			getDashboardTopics(),
		]);
		if (!overview.ok) throw new Error(overview.message);
		if (!statuses.ok) throw new Error(statuses.message);
		if (!recent.ok) throw new Error(recent.message);
		if (!topics.ok) throw new Error(topics.message);
		return {
			overview: overview.data,
			statuses: statuses.data,
			recent: recent.data.items,
			topics: topics.data.slice(0, 10),
		};
	},
	component: Dashboard,
});

function Dashboard() {
	const data = Route.useLoaderData();
	return (
		<>
			<div className="hidden lg:block">
				<DashboardPage data={data} />
			</div>
			<MobileDashboard data={data} />
		</>
	);
}
