import { Card } from "@dinus-aspiration/ui/components/card";
import {
	activityIcons,
	dateFormatter,
	relativeFormatter,
	statusLabels,
} from "../constants";
import type { DashboardActivity } from "../types";

export function DashboardActivityCard({
	items,
}: {
	items: DashboardActivity[];
}) {
	return (
		<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
			<h2 className="pb-1.5 font-heading text-[12.5px] font-bold text-foreground">
				Aktivitas Terbaru
			</h2>
			{items.length === 0 ? (
				<p className="py-4 text-center text-xs text-muted-foreground">
					Belum ada aktivitas.
				</p>
			) : (
				<ul className="divide-y divide-border">
					{items.map((item) => (
						<ActivityItem key={item.id} item={item} />
					))}
				</ul>
			)}
		</Card>
	);
}

function relativeTime(iso: string) {
	const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
	if (minutes < 1) return "Baru saja";
	if (minutes < 60) return relativeFormatter.format(-minutes, "minute");
	const hours = Math.round(minutes / 60);
	if (hours < 24) return relativeFormatter.format(-hours, "hour");
	const days = Math.round(hours / 24);
	if (days < 30) return relativeFormatter.format(-days, "day");
	return dateFormatter.format(new Date(iso));
}

function ActivityItem({ item }: { item: DashboardActivity }) {
	const style = activityIcons[item.handlingStatus ?? "response"];
	const Icon = style.icon;
	return (
		<li className="flex items-start gap-2 py-2">
			<span
				className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${style.className}`}
			>
				<Icon className="size-2.75" />
			</span>
			<div className="min-w-0">
				<p className="line-clamp-1 text-[10.5px] font-medium text-foreground">
					{item.title}
				</p>
				<p className="text-[9px] text-muted-foreground">
					{item.handlingStatus
						? `Status: ${statusLabels[item.handlingStatus]}`
						: "Tanggapan resmi dikirim"}
					{" · "}
					{relativeTime(item.createdAt)}
				</p>
			</div>
		</li>
	);
}
