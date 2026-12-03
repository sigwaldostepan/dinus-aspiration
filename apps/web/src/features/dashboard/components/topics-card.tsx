import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { DashboardTopic } from "../types";

export function TopicsCard({ topics }: { topics: DashboardTopic[] }) {
	const top = topics.slice(0, 3);

	return (
		<Card className="gap-3 border border-border p-5 shadow-card ring-0">
			<div className="flex items-center justify-between gap-3">
				<h2 className="font-heading text-base font-semibold">Topik Populer</h2>
				<span className="text-xs text-muted-foreground">Mingguan</span>
			</div>

			{top.length === 0 ? (
				<p className="py-2 text-xs text-muted-foreground">
					Belum ada topik minggu ini.
				</p>
			) : (
				<ol className="flex flex-col gap-2.5">
					{top.map((topic, index) => (
						<li key={topic.id} className="flex items-center gap-3 text-sm">
							<span className="font-heading text-xs font-bold tabular-nums text-action-strong">
								{String(index + 1).padStart(2, "0")}
							</span>
							<span className="min-w-0 flex-1 truncate text-foreground">
								{topic.label}
							</span>
							<span className="text-xs font-semibold tabular-nums text-muted-foreground">
								{topic.aspirationCount}
							</span>
						</li>
					))}
				</ol>
			)}

			<Button asChild variant="outline" size="sm" className="mt-1 w-full">
				<Link to="/topics" search={{ period: "week" }}>
					Lihat Top 10 Topik
					<ArrowUpRight />
				</Link>
			</Button>
		</Card>
	);
}
