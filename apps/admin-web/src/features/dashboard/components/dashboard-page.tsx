import { Button } from "@dinus-aspiration/ui/components/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dinus-aspiration/ui/components/select";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import { CalendarDays, Inbox, RefreshCw } from "lucide-react";
import { countStatus } from "../constants";
import { currentMonth } from "../range";
import type { DashboardData } from "../types";
import { DashboardActivityCard } from "./dashboard-activity-card";
import { DashboardProgressCard } from "./dashboard-progress-card";
import { DashboardQueueCard } from "./dashboard-queue-card";
import { DashboardRecentCard } from "./dashboard-recent-card";
import { DashboardStatCards } from "./dashboard-stat-cards";
import { DashboardTopicsCard } from "./dashboard-topics-card";
import { monthOptions } from "./month";

export function DashboardPage({
	data,
	month,
}: {
	data: DashboardData;
	month: string;
}) {
	const router = useRouter();
	const queryClient = useQueryClient();
	const { overview, statuses, recent, topics, activity } = data;

	return (
		<div className="flex flex-col gap-4">
			<header className="flex flex-wrap items-center justify-between gap-4">
				<div className="flex flex-col gap-1">
					<h1 className="font-heading text-2xl font-bold text-foreground">
						Dashboard Pengelolaan Aspirasi
					</h1>
					<p className="text-xs text-subtle-foreground">
						Selamat Datang di Dashboard Dinus Aspiration
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<Select
						value={month}
						onValueChange={(value) => {
							void router.navigate({ to: "/", search: { month: value } });
						}}
					>
						<SelectTrigger
							aria-label="Pilih bulan"
							className="h-9 gap-2 bg-card px-3 text-xs font-semibold"
						>
							<CalendarDays className="size-3.5 text-muted-foreground" />
							<SelectValue />
						</SelectTrigger>
						<SelectContent position="popper">
							{monthOptions(currentMonth()).map((option) => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<Button
						variant="outline"
						size="sm"
						className="h-9 gap-2 px-3"
						onClick={() => {
							void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
						}}
					>
						<RefreshCw className="size-3.25" />
						Perbarui Data
					</Button>
					<Button asChild size="sm" className="h-9 gap-2 px-3">
						<Link to="/aspirations">
							<Inbox className="size-3.25" />
							Kelola Aspirasi
						</Link>
					</Button>
				</div>
			</header>

			<DashboardStatCards
				month={month}
				total={overview.totalAspirations}
				published={overview.publishedAspirations}
				statuses={statuses}
			/>

			<div className="grid grid-cols-1 gap-3 xl:grid-cols-[1fr_344px]">
				<div className="flex flex-col gap-3">
					<DashboardRecentCard items={recent} />
					<DashboardProgressCard month={month} statuses={statuses} />
				</div>

				<div className="flex flex-col gap-3">
					<DashboardQueueCard reviewing={countReviewing(statuses)} />
					<DashboardTopicsCard topics={topics} />
					<DashboardActivityCard items={activity} />
				</div>
			</div>
		</div>
	);
}

function countReviewing(statuses: DashboardData["statuses"]) {
	return countStatus(statuses, "under_review");
}
