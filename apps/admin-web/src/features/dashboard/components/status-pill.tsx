import type { DashboardStatus } from "../types";

const handlingStyles = {
	accepted: {
		label: "Diterima",
		className: "bg-info-soft text-info-strong",
		dot: "bg-info",
	},
	under_review: {
		label: "Dalam Peninjauan",
		className: "bg-info-soft text-info-strong",
		dot: "bg-info",
	},
	in_progress: {
		label: "Sedang Diproses",
		className: "bg-warning-soft text-warning-strong",
		dot: "bg-warning",
	},
	completed: {
		label: "Selesai",
		className: "bg-success-soft text-success-strong",
		dot: "bg-success",
	},
	rejected: {
		label: "Ditolak",
		className: "bg-destructive-soft text-destructive-strong",
		dot: "bg-destructive",
	},
} satisfies Record<DashboardStatus["label"], unknown>;

export function HandlingPill({ status }: { status: DashboardStatus["label"] }) {
	const style = handlingStyles[status];
	return (
		<span
			className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${style.className}`}
		>
			<span className={`size-1 rounded-full ${style.dot}`} />
			{style.label}
		</span>
	);
}
