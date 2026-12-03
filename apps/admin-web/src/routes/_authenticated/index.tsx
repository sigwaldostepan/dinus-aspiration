import { createFileRoute } from "@tanstack/react-router";
import {
	DashboardPage,
	getDashboardActivity,
	getDashboardOverview,
	getDashboardStatuses,
	getDashboardTopics,
	getRecentAspirations,
	MobileDashboard,
} from "#/features/dashboard";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const Route = createFileRoute("/_authenticated/")({
	validateSearch: (search: Record<string, unknown>): { month?: string } => ({
		month:
			typeof search.month === "string" && MONTH_PATTERN.test(search.month)
				? search.month
				: undefined,
	}),
	loaderDeps: ({ search }) => search,
	loader: async ({ deps }) => {
		const month = deps.month ?? currentMonth();
		const range = monthRange(month);
		const [overview, statuses, recent, topics, activity] = await Promise.all([
			getDashboardOverview(range),
			getDashboardStatuses(range),
			getRecentAspirations(5),
			getDashboardTopics(range),
			getDashboardActivity(5),
		]);
		if (!overview.ok) throw new Error(overview.message);
		if (!statuses.ok) throw new Error(statuses.message);
		if (!recent.ok) throw new Error(recent.message);
		if (!topics.ok) throw new Error(topics.message);
		if (!activity.ok) throw new Error(activity.message);
		return {
			month,
			overview: overview.data,
			statuses: statuses.data,
			recent: recent.data.items,
			topics: topics.data.slice(0, 10),
			activity: activity.data,
		};
	},
	component: Dashboard,
});

function currentMonth() {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Jakarta",
		year: "numeric",
		month: "2-digit",
	}).format(new Date());
}

function monthRange(month: string) {
	const [year, value] = month.split("-").map(Number);
	const nextYear = value === 12 ? year + 1 : year;
	const nextMonth = value === 12 ? 1 : value + 1;
	return {
		from: `${month}-01T00:00:00+07:00`,
		to: `${nextYear}-${String(nextMonth).padStart(2, "0")}-01T00:00:00+07:00`,
	};
}

function Dashboard() {
	const data = Route.useLoaderData();
	return (
		<>
			<div className="hidden lg:block">
				<DashboardPage data={data} month={data.month} />
			</div>
			<MobileDashboard data={data} month={data.month} />
		</>
	);
}
