import {
	Ban,
	CircleCheck,
	Clock,
	Eye,
	Inbox,
	type LucideIcon,
	Sun,
} from "lucide-react";

const toneStyles = {
	info: { box: "bg-brand-soft text-brand", icon: Inbox },
	review: { box: "bg-warning-soft text-warning-strong", icon: Clock },
	published: { box: "bg-success-soft text-success-strong", icon: Eye },
	progress: { box: "bg-warning-soft text-warning-strong", icon: Sun },
	done: { box: "bg-action-soft text-action-strong", icon: CircleCheck },
	danger: { box: "bg-destructive-soft text-destructive-strong", icon: Ban },
} satisfies Record<string, { box: string; icon: LucideIcon }>;

export type StatTone = keyof typeof toneStyles;

type StatCardProps = {
	label: string;
	value: number;
	delta: string;
	tone: StatTone;
};

export function StatCard({ label, value, delta, tone }: StatCardProps) {
	const style = toneStyles[tone];
	const Icon = style.icon;
	return (
		<div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3.5 shadow-card">
			<div
				className={`grid size-[26px] place-items-center rounded-md ${style.box}`}
			>
				<Icon className="size-3.25" />
			</div>
			<p className="text-xs text-muted-foreground">{label}</p>
			<p className="font-heading text-2xl font-bold tabular-nums text-foreground">
				{value}
			</p>
			<p className="text-[9px] text-muted-foreground">{delta}</p>
		</div>
	);
}
