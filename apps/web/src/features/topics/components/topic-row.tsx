import { Badge } from "@dinus-aspiration/ui/components/badge";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@dinus-aspiration/ui/components/tooltip";
import { Link } from "@tanstack/react-router";
import { ChevronRight, TrendingUp } from "lucide-react";
import type { TopicSearch } from "../search-params";
import type { TopicListItem } from "../types";
import { formatTrend } from "./topic-format";

export function TopicRow({
	item,
	maxCount,
	search,
}: {
	item: TopicListItem;
	maxCount: number;
	search: TopicSearch;
}) {
	const percent = maxCount > 0 ? (item.aspirationCount / maxCount) * 100 : 0;
	const top = item.rank <= 3;

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<Link
					to="/topics/$topicId"
					params={{ topicId: item.id }}
					search={{ period: search.period, date: search.date }}
					className="group flex items-center gap-4 border-b border-border px-5 py-4 last:border-b-0 hover:bg-muted/50"
				>
					<div
						className={`flex size-10 shrink-0 items-center justify-center rounded-lg font-heading text-sm font-semibold tabular-nums ${
							top
								? "bg-success-soft text-success-strong"
								: "bg-muted text-subtle-foreground"
						}`}
					>
						{String(item.rank).padStart(2, "0")}
					</div>
					<div className="flex min-w-0 flex-1 flex-col gap-2">
						<div className="flex flex-col gap-1.5">
							<h2 className="truncate font-heading text-base font-semibold">
								{item.label}
							</h2>
							{item.keywords && item.keywords.length > 0 && (
								<div className="flex flex-wrap gap-1.5">
									{item.keywords.map((keyword) => (
										<Badge
											key={keyword}
											variant="secondary"
											className="bg-muted text-xs text-subtle-foreground"
										>
											{keyword}
										</Badge>
									))}
								</div>
							)}
						</div>
						<div className="h-1 w-full overflow-hidden rounded-full bg-muted">
							<div
								className="h-full rounded-full bg-success"
								style={{ width: `${percent}%` }}
							/>
						</div>
					</div>
					<div className="flex w-32 shrink-0 flex-col items-end gap-0.5">
						<span className="font-heading text-2xl font-bold tabular-nums">
							{item.aspirationCount}
						</span>
						<span className="text-xs text-subtle-foreground">
							aspirasi terkait
						</span>
						<TrendText value={item.trend} label="dibanding periode lalu" />
					</div>
					<ChevronRight className="size-4 shrink-0 text-subtle-foreground transition-transform group-hover:translate-x-0.5" />
				</Link>
			</TooltipTrigger>
			<TooltipContent>Buka detail topik</TooltipContent>
		</Tooltip>
	);
}

function TrendText({ value, label }: { value: number | null; label: string }) {
	if (value === null) return null;
	const up = value >= 0;
	return (
		<span
			className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
				up ? "text-success-strong" : "text-destructive-strong"
			}`}
		>
			<TrendingUp className={`size-3 ${up ? "" : "rotate-180"}`} />
			{formatTrend(value)}
			<span className="sr-only">{label}</span>
		</span>
	);
}
