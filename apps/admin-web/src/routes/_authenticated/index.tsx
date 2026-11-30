import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage, MobileDashboard } from "#/features/dashboard";

export const Route = createFileRoute("/_authenticated/")({
	component: Dashboard,
});

function Dashboard() {
	return (
		<>
			<div className="hidden lg:block">
				<DashboardPage />
			</div>
			<MobileDashboard />
		</>
	);
}
