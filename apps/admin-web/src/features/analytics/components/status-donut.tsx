import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@dinus-aspiration/ui/components/chart";
import { Cell, Pie, PieChart } from "recharts";
import type { StatusCount } from "../types";

const STATUS_LABEL: Record<StatusCount["label"], string> = {
	accepted: "Diterima",
	under_review: "Dalam Peninjauan",
	in_progress: "Sedang Diproses",
	completed: "Selesai",
	rejected: "Ditolak",
};

const STATUS_COLOR: Record<StatusCount["label"], string> = {
	accepted: "var(--brand)",
	under_review: "var(--warning)",
	in_progress: "var(--brand-deep)",
	completed: "var(--success)",
	rejected: "var(--destructive)",
};

const chartConfig = Object.fromEntries(
	(Object.keys(STATUS_LABEL) as StatusCount["label"][]).map((label) => [
		label,
		{ label: STATUS_LABEL[label], color: STATUS_COLOR[label] },
	]),
) satisfies ChartConfig;

export function StatusDonut({ statuses }: { statuses: StatusCount[] }) {
	const total = statuses.reduce((sum, item) => sum + item.count, 0);
	const data = statuses.map((item) => ({
		name: item.label,
		value: item.count,
		fill: STATUS_COLOR[item.label],
	}));

	return (
		<div className="grid gap-4 sm:grid-cols-[180px_1fr] sm:items-center">
			<ChartContainer
				config={chartConfig}
				className="mx-auto aspect-square h-44"
			>
				<PieChart>
					<ChartTooltip content={<ChartTooltipContent hideLabel />} />
					<Pie
						data={data}
						dataKey="value"
						nameKey="name"
						innerRadius={52}
						outerRadius={80}
						strokeWidth={0}
					>
						{data.map((entry) => (
							<Cell key={entry.name} fill={entry.fill} />
						))}
					</Pie>
				</PieChart>
			</ChartContainer>
			<ul className="flex flex-col gap-2 text-sm">
				{statuses.map((item) => (
					<li
						key={item.label}
						className="flex items-center justify-between gap-3"
					>
						<span className="flex items-center gap-2">
							<span
								className="size-2.5 rounded-full"
								style={{ backgroundColor: STATUS_COLOR[item.label] }}
							/>
							{STATUS_LABEL[item.label]}
						</span>
						<span className="font-medium tabular-nums">{item.count}</span>
					</li>
				))}
				<li className="mt-1 flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
					<span>Total</span>
					<span className="font-medium tabular-nums text-foreground">
						{total}
					</span>
				</li>
			</ul>
		</div>
	);
}
