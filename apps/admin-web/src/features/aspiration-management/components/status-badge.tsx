import type { HandlingStatus } from "../types";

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
} satisfies Record<HandlingStatus, unknown>;

function Pill({
	label,
	className,
	dot,
}: {
	label: string;
	className: string;
	dot: string;
}) {
	return (
		<span
			className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${className}`}
		>
			<span className={`size-1 rounded-full ${dot}`} />
			{label}
		</span>
	);
}

export function HandlingBadge({ status }: { status: HandlingStatus }) {
	return <Pill {...handlingStyles[status]} />;
}
