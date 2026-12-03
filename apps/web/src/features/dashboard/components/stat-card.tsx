import type { LucideIcon } from "lucide-react";

const TONE_CLASS = {
	brand: "bg-brand-soft text-brand",
	success: "bg-success-soft text-success",
	warning: "bg-warning-soft text-warning",
	action: "bg-action-soft text-action",
} as const;

export type StatTone = keyof typeof TONE_CLASS;

export function StatCard({
	icon: Icon,
	label,
	value,
	hint,
	tone,
}: {
	icon: LucideIcon;
	label: string;
	value: number;
	hint: string;
	tone: StatTone;
}) {
	return (
		<div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 shadow-card">
			<span
				className={`grid size-8 place-items-center rounded-lg ${TONE_CLASS[tone]}`}
			>
				<Icon className="size-4" aria-hidden />
			</span>
			<span className="text-xs text-muted-foreground">{label}</span>
			<div className="flex items-baseline justify-between gap-2">
				<p className="font-heading text-2xl font-bold tabular-nums">{value}</p>
				<span className="text-right text-[10px] text-muted-foreground">
					{hint}
				</span>
			</div>
		</div>
	);
}
