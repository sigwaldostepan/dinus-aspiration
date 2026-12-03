import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import type { DashboardData } from "../types";
import { HandlingPill } from "./status-pill";

export function MobileDashboard({ data }: { data: DashboardData }) {
	const { overview, statuses, recent } = data;
	const rejected =
		statuses.find((item) => item.label === "rejected")?.count ?? 0;

	const stats = [
		{ label: "Total Aspirasi Masuk", value: overview.totalAspirations },
		{ label: "Dipublikasikan", value: overview.publishedAspirations },
		{ label: "Ditolak", value: rejected },
	];

	return (
		<div className="flex flex-col gap-3 lg:hidden">
			<div className="flex flex-col gap-1">
				<h1 className="font-heading text-[13px] font-extrabold text-foreground">
					Selamat Datang di Dashboard Dinus Aspiration
				</h1>
				<p className="text-[9px] text-subtle-foreground">
					Ringkasan aspirasi hari ini
				</p>
			</div>

			<div className="grid grid-cols-2 gap-2.5">
				{stats.map((stat) => (
					<Card
						key={stat.label}
						className="gap-1 border border-border p-2.75 shadow-none ring-0"
					>
						<p className="text-[8.5px] text-muted-foreground">{stat.label}</p>
						<p className="font-heading text-[18px] font-bold tabular-nums text-foreground">
							{stat.value}
						</p>
					</Card>
				))}
			</div>

			<p className="font-heading text-[11.5px] font-bold text-foreground">
				Aspirasi Masuk Terbaru
			</p>
			<div className="flex flex-col gap-2">
				{recent.length === 0 ? (
					<p className="text-xs text-muted-foreground">Belum ada aspirasi.</p>
				) : (
					recent.slice(0, 3).map((item) => (
						<Card
							key={item.id}
							className="gap-1.5 border border-border p-2.5 shadow-none ring-0"
						>
							<p className="font-heading text-[9.5px] font-semibold text-foreground">
								{item.title}
							</p>
							<div className="flex items-center justify-between">
								<HandlingPill status={item.handlingStatus} />
								<Button
									asChild
									variant="ghost"
									size="sm"
									className="h-6 px-1 text-[8.5px] font-semibold text-action-strong"
								>
									<Link
										to="/aspirations/$aspirationId"
										params={{ aspirationId: item.id }}
									>
										Tinjau
									</Link>
								</Button>
							</div>
						</Card>
					))
				)}
			</div>
		</div>
	);
}
