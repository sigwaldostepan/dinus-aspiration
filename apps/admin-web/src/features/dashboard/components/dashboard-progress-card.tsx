import { Card } from "@dinus-aspiration/ui/components/card";
import { countStatus, progressItems } from "../constants";
import type { DashboardStatus } from "../types";
import { monthLabel } from "./month";

export function DashboardProgressCard({
	month,
	statuses,
}: {
	month: string;
	statuses: DashboardStatus[];
}) {
	const progressTotal =
		progressItems.reduce(
			(sum, item) => sum + countStatus(statuses, item.status),
			0,
		) || 1;

	return (
		<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
			<div className="flex items-center justify-between pb-3">
				<h2 className="font-heading text-[13.5px] font-bold text-foreground">
					Progres Penanganan
				</h2>
				<span className="text-[9px] text-muted-foreground">
					Data {monthLabel(month)}
				</span>
			</div>
			<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
				{progressItems.map((item) => (
					<div
						key={item.status}
						className={`flex flex-col gap-0.5 rounded-md px-3 py-2 ${item.tile}`}
					>
						<span className="font-heading text-lg font-bold tabular-nums">
							{countStatus(statuses, item.status)}
						</span>
						<span className="text-[9px] font-medium">{item.label}</span>
					</div>
				))}
			</div>
			<div
				className="mt-3 flex h-2 overflow-hidden rounded-full bg-muted"
				role="img"
				aria-label="Distribusi progres penanganan"
			>
				{progressItems.map((item) => (
					<div
						key={item.status}
						className={item.bar}
						style={{
							width: `${(countStatus(statuses, item.status) / progressTotal) * 100}%`,
						}}
					/>
				))}
			</div>
		</Card>
	);
}
