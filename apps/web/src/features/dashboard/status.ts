import type { DashboardAspiration } from "./types";

export type StatusTone =
	| "brand"
	| "success"
	| "warning"
	| "info"
	| "destructive"
	| "muted"
	| "action";

export const HANDLING_LABEL: Record<string, string> = {
	accepted: "Diterima",
	under_review: "Dalam Peninjauan",
	in_progress: "Sedang Diproses",
	completed: "Selesai",
	rejected: "Ditolak",
};

export const HANDLING_TONE: Record<string, StatusTone> = {
	accepted: "muted",
	under_review: "info",
	in_progress: "warning",
	completed: "success",
	rejected: "destructive",
};

export type Moderation = {
	label: string;
	tone: StatusTone;
};

export function getModeration(
	item: Pick<DashboardAspiration, "handlingStatus" | "publishedAt">,
): Moderation {
	if (item.handlingStatus === "rejected")
		return { label: "Ditolak", tone: "destructive" };
	if (item.publishedAt) return { label: "Dipublikasikan", tone: "success" };
	return { label: "Menunggu Moderasi", tone: "warning" };
}

export type StatusBucket = {
	key: string;
	label: string;
	count: number;
	color: string;
	dotClass: string;
};

export function buildStatusBuckets(
	items: DashboardAspiration[],
): StatusBucket[] {
	const count = (match: (item: DashboardAspiration) => boolean) =>
		items.filter(match).length;

	return [
		{
			key: "published",
			label: "Dipublikasikan",
			count: count(
				(item) =>
					item.publishedAt !== null &&
					(item.handlingStatus === "accepted" ||
						item.handlingStatus === "under_review"),
			),
			color: "var(--success)",
			dotClass: "bg-success",
		},
		{
			key: "in_progress",
			label: "Sedang Diproses",
			count: count((item) => item.handlingStatus === "in_progress"),
			color: "var(--warning)",
			dotClass: "bg-warning",
		},
		{
			key: "completed",
			label: "Selesai",
			count: count((item) => item.handlingStatus === "completed"),
			color: "var(--action)",
			dotClass: "bg-action",
		},
		{
			key: "waiting",
			label: "Menunggu Moderasi",
			count: count(
				(item) =>
					item.publishedAt === null && item.handlingStatus !== "rejected",
			),
			color: "var(--muted-foreground)",
			dotClass: "bg-muted-foreground",
		},
		{
			key: "rejected",
			label: "Ditolak",
			count: count((item) => item.handlingStatus === "rejected"),
			color: "var(--destructive)",
			dotClass: "bg-destructive",
		},
	];
}
