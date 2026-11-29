import { ArrowUpRight } from "lucide-react";
import { popularTopics } from "../mock-data";

const maxCount = Math.max(...popularTopics.map((topic) => topic.count));

export function PopularTopics() {
	return (
		<aside className="rounded-xl bg-card p-5 shadow-card">
			<div className="flex items-start justify-between">
				<div>
					<h2 className="font-heading text-lg font-semibold">Topik Populer</h2>
					<p className="text-xs text-muted-foreground">
						Mingguan · 10–16 Feb 2025
					</p>
				</div>
				<span className="rounded-full bg-action-soft px-2 py-0.5 text-[11px] font-semibold text-action-strong">
					ML
				</span>
			</div>

			<ol className="mt-5 space-y-4">
				{popularTopics.map((topic, index) => (
					<li key={topic.name} className="flex items-center gap-3">
						<span className="w-5 font-heading text-sm font-bold tabular-nums text-action-strong">
							{String(index + 1).padStart(2, "0")}
						</span>
						<div className="min-w-0 flex-1">
							<p className="truncate text-sm font-medium">{topic.name}</p>
							<div className="mt-1.5 h-1.5 rounded-full bg-muted">
								<div
									className="h-full rounded-full bg-action"
									style={{ width: `${(topic.count / maxCount) * 100}%` }}
								/>
							</div>
						</div>
						<span className="text-sm font-semibold tabular-nums">
							{topic.count}
						</span>
					</li>
				))}
			</ol>

			<button
				type="button"
				className="mt-5 flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg bg-muted py-2.5 text-sm font-medium hover:bg-muted/70"
			>
				Lihat semua topik
				<ArrowUpRight className="size-4" aria-hidden />
			</button>
		</aside>
	);
}
