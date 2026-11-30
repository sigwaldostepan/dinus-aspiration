import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import { incomingAspirations, moderationQueue, stats } from "../mock-data";
import { ModerationPill } from "./status-pill";

const mobileStats = stats.filter((stat) =>
	[
		"Total Aspirasi Masuk",
		"Menunggu Moderasi",
		"Dipublikasikan",
		"Ditolak",
	].includes(stat.label),
);

export function MobileDashboard() {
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
				{mobileStats.map((stat) => (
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

			<div className="flex items-center justify-between rounded-xl bg-brand p-3.25 text-white">
				<div className="flex flex-col gap-0.5">
					<p className="text-[9.5px] font-semibold text-brand-soft">
						Antrean Moderasi
					</p>
					<p className="font-heading text-[22px] font-extrabold">
						{moderationQueue.count}
					</p>
					<p className="text-[8px] text-brand-soft">
						aspirasi menunggu tinjauan
					</p>
				</div>
				<Button
					asChild
					size="sm"
					className="h-7 bg-action-strong px-2.5 text-[9px] hover:bg-action-strong/90"
				>
					<Link to="/aspirations" search={{ moderation: "pending_moderation" }}>
						Tinjau
					</Link>
				</Button>
			</div>

			<p className="font-heading text-[11.5px] font-bold text-foreground">
				Aspirasi Masuk Terbaru
			</p>
			<div className="flex flex-col gap-2">
				{incomingAspirations.slice(0, 3).map((item) => (
					<Card
						key={item.id}
						className="gap-1.5 border border-border p-2.5 shadow-none ring-0"
					>
						<p className="font-heading text-[9.5px] font-semibold text-foreground">
							{item.title}
						</p>
						<div className="flex items-center justify-between">
							<ModerationPill status={item.status} />
							<span className="text-[8.5px] font-semibold text-action-strong">
								Tinjau
							</span>
						</div>
					</Card>
				))}
			</div>
		</div>
	);
}
