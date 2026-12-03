import {
	Ban,
	CircleCheck,
	Clock,
	Inbox,
	type LucideIcon,
	MessageSquare,
	Sun,
} from "lucide-react";
import type { DashboardStatus } from "./types";

export const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "Asia/Jakarta",
});

export const monthFormatter = new Intl.DateTimeFormat("id-ID", {
	month: "long",
	year: "numeric",
	timeZone: "UTC",
});

export const relativeFormatter = new Intl.RelativeTimeFormat("id-ID", {
	numeric: "auto",
});

export const statusLabels: Record<DashboardStatus["label"], string> = {
	accepted: "Diterima",
	under_review: "Dalam Peninjauan",
	in_progress: "Sedang Diproses",
	completed: "Selesai",
	rejected: "Ditolak",
};

export const activityIcons: Record<
	DashboardStatus["label"] | "response",
	{ icon: LucideIcon; className: string }
> = {
	accepted: { icon: Inbox, className: "bg-brand-soft text-brand" },
	under_review: { icon: Clock, className: "bg-brand-soft text-brand" },
	in_progress: { icon: Sun, className: "bg-warning-soft text-warning-strong" },
	completed: {
		icon: CircleCheck,
		className: "bg-success-soft text-success-strong",
	},
	rejected: {
		icon: Ban,
		className: "bg-destructive-soft text-destructive-strong",
	},
	response: {
		icon: MessageSquare,
		className: "bg-action-soft text-action-strong",
	},
};

export const progressItems = [
	{
		label: "Sedang Diproses",
		status: "in_progress",
		tile: "bg-warning-soft text-warning-strong",
		bar: "bg-warning",
	},
	{
		label: "Selesai",
		status: "completed",
		tile: "bg-success-soft text-success-strong",
		bar: "bg-success",
	},
	{
		label: "Diterima",
		status: "accepted",
		tile: "bg-muted text-muted-foreground",
		bar: "bg-muted-foreground/40",
	},
	{
		label: "Dalam Peninjauan",
		status: "under_review",
		tile: "bg-brand-soft text-brand",
		bar: "bg-brand",
	},
] as const satisfies ReadonlyArray<{
	label: string;
	status: DashboardStatus["label"];
	tile: string;
	bar: string;
}>;

export function countStatus(
	statuses: DashboardStatus[],
	label: DashboardStatus["label"],
) {
	return statuses.find((item) => item.label === label)?.count ?? 0;
}
