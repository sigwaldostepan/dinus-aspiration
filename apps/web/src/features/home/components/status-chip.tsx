import type { Tone } from "../types";

const toneStyles: Record<Tone, { chip: string; dot: string }> = {
	brand: { chip: "bg-brand-soft text-brand", dot: "bg-brand" },
	success: { chip: "bg-success-soft text-success-strong", dot: "bg-success" },
	warning: { chip: "bg-warning-soft text-warning-strong", dot: "bg-warning" },
	info: { chip: "bg-info-soft text-info-strong", dot: "bg-info" },
	neutral: {
		chip: "bg-muted text-subtle-foreground",
		dot: "bg-muted-foreground",
	},
};

export function StatusChip({ label, tone }: { label: string; tone: Tone }) {
	const style = toneStyles[tone];

	return (
		<span
			className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${style.chip}`}
		>
			<span className={`size-1.5 rounded-full ${style.dot}`} />
			{label}
		</span>
	);
}
