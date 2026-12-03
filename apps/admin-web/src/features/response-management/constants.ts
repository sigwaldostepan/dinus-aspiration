import type { HandlingStatus, ResponseTab } from "./types";

export const PAGE_SIZE = 10;

export const tabs: { key: ResponseTab; label: string }[] = [
	{ key: "all", label: "Semua" },
	{ key: "unanswered", label: "Belum Ditanggapi" },
	{ key: "under_review", label: "Dalam Peninjauan" },
	{ key: "in_progress", label: "Sedang Diproses" },
	{ key: "completed", label: "Selesai" },
];

export const handlingLabel: Record<HandlingStatus, string> = {
	accepted: "Diterima",
	under_review: "Dalam Peninjauan",
	in_progress: "Sedang Diproses",
	completed: "Selesai",
};

export const handlingTone: Record<HandlingStatus, string> = {
	accepted: "bg-info-soft text-info-strong",
	under_review: "bg-info-soft text-info-strong",
	in_progress: "bg-warning-soft text-warning-strong",
	completed: "bg-success-soft text-success-strong",
};

export const handlingDot: Record<HandlingStatus, string> = {
	accepted: "bg-info",
	under_review: "bg-info",
	in_progress: "bg-warning",
	completed: "bg-success",
};
