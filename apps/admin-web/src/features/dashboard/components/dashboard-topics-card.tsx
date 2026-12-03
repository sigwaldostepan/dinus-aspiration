import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import type { DashboardTopic } from "../types";

export function DashboardTopicsCard({ topics }: { topics: DashboardTopic[] }) {
	return (
		<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
			<div className="flex items-center justify-between pb-2.5">
				<h2 className="font-heading text-[12.5px] font-bold text-foreground">
					Top 10 Topik
				</h2>
				<span className="rounded-md bg-muted px-2 py-0.5 text-[8.5px] font-semibold text-foreground">
					Bulanan
				</span>
			</div>
			{topics.length === 0 ? (
				<p className="py-4 text-center text-xs text-muted-foreground">
					Belum ada topik.
				</p>
			) : (
				<ol className="flex flex-col gap-2">
					{topics.map((topic, index) => (
						<li
							key={topic.id}
							className="flex items-center justify-between text-[10.5px]"
						>
							<span className="flex items-center gap-2 text-foreground">
								<span className="font-semibold text-action-strong">
									{String(index + 1).padStart(2, "0")}
								</span>
								{topic.label}
							</span>
							<span className="font-semibold tabular-nums text-subtle-foreground">
								{topic.aspirationCount}
							</span>
						</li>
					))}
				</ol>
			)}
			<Button
				asChild
				variant="outline"
				size="sm"
				className="mt-3 h-8 w-full text-[10px]"
			>
				<Link to="/analytics">Buka Statistik & Analytics ↗</Link>
			</Button>
		</Card>
	);
}
