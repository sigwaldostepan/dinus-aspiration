import { useDashboardData } from "../queries";
import type { DashboardRange } from "../types";
import { DashboardPage } from "./dashboard-page";
import { MobileDashboard } from "./mobile-dashboard";

export function DashboardScreen({
	month,
	range,
}: {
	month: string;
	range: DashboardRange;
}) {
	const { data, error } = useDashboardData(range);

	if (!data) {
		return error ? (
			<p role="alert" className="text-xs text-destructive">
				{error}
			</p>
		) : null;
	}

	return (
		<>
			<div className="hidden lg:block">
				<DashboardPage data={data} month={month} />
			</div>
			<MobileDashboard data={data} month={month} />
		</>
	);
}
