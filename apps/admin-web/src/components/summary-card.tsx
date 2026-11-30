import type { LucideIcon } from "lucide-react";

const toneStyles = {
	info: "bg-brand-soft text-brand",
	warning: "bg-warning-soft text-warning",
	success: "bg-success-soft text-success",
	danger: "bg-destructive-soft text-destructive",
	action: "bg-action-soft text-action-strong",
} as const;

export type SummaryTone = keyof typeof toneStyles;

type SummaryCardProps = {
	label: string;
	value: number;
	tone: SummaryTone;
	icon: LucideIcon;
};

export function SummaryCard({
	label,
	value,
	tone,
	icon: Icon,
}: SummaryCardProps) {
	return (
		<div className="flex items-center gap-2.5 rounded-lg border border-border bg-card p-3.5 shadow-card">
			<div
				className={`grid size-8 shrink-0 place-items-center rounded-md ${toneStyles[tone]}`}
			>
				<Icon className="size-4" />
			</div>
			<div className="min-w-0">
				<p className="font-heading text-xl font-bold tabular-nums text-foreground">
					{value}
				</p>
				<p className="truncate text-[10px] text-muted-foreground">{label}</p>
			</div>
		</div>
	);
}
