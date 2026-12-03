import { Card } from "@dinus-aspiration/ui/components/card";
import { TooltipProvider } from "@dinus-aspiration/ui/components/tooltip";
import { useNavigate } from "@tanstack/react-router";
import { Sparkles, TrendingUp } from "lucide-react";
import type { TopicSearch } from "../search-params";
import type { TopicList, TopicPeriodType } from "../types";
import { formatTrend } from "./topic-format";
import { TopicRow } from "./topic-row";
import { TopicSidebar } from "./topic-sidebar";

const PERIOD_LABEL: Record<TopicPeriodType, string> = {
	week: "Mingguan",
	month: "Bulanan",
};

export function TopicListPage({
	list,
	search,
}: {
	list: TopicList;
	search: TopicSearch;
}) {
	const navigate = useNavigate({ from: "/topics/" });

	function update(next: Partial<TopicSearch>) {
		navigate({ search: { ...search, ...next } });
	}

	const periodLabel = PERIOD_LABEL[search.period].toLowerCase();
	const maxCount = Math.max(
		0,
		...list.items.map((item) => item.aspirationCount),
	);

	return (
		<TooltipProvider>
			<div className="mx-auto w-full max-w-6xl px-6 py-8">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div>
						<h1 className="font-heading text-3xl font-bold">Topik Populer</h1>
						<p className="mt-1 text-sm text-subtle-foreground">
							Topik dibentuk otomatis dari aspirasi yang telah dipublikasikan
							oleh pihak kampus.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<div className="inline-flex rounded-md border border-border p-0.5">
							{(Object.keys(PERIOD_LABEL) as TopicPeriodType[]).map((type) => (
								<button
									key={type}
									type="button"
									onClick={() => update({ period: type })}
									aria-pressed={search.period === type}
									className={`h-8 rounded px-3 text-sm font-medium ${
										search.period === type
											? "bg-action-strong text-white"
											: "text-subtle-foreground hover:bg-muted"
									}`}
								>
									{PERIOD_LABEL[type]}
								</button>
							))}
						</div>
						<label className="flex items-center gap-2 text-sm">
							<span className="sr-only">Pilih tanggal</span>
							<input
								type="date"
								value={search.date ?? ""}
								onChange={(event) =>
									update({ date: event.target.value || undefined })
								}
								className="h-9 rounded-md border border-border bg-background px-3 text-sm"
							/>
						</label>
					</div>
				</div>

				<div className="mt-6 flex items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3">
					<div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-background">
						<Sparkles className="size-4 text-action-strong" />
					</div>
					<div className="min-w-0 flex-1">
						<p className="text-sm font-semibold">
							Analisis Topik berbasis Machine Learning
						</p>
						<p className="text-xs text-subtle-foreground">
							Aspirasi diproses melalui praproses teks Bahasa Indonesia,
							ekstraksi fitur, dan pengelompokan topik. Hanya aspirasi berstatus
							Dipublikasikan yang dianalisis.
						</p>
					</div>
				</div>

				<div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
					<Card className="gap-0 border border-border p-0 shadow-card ring-0">
						<div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
							<div>
								<h2 className="font-heading text-base font-semibold">
									{list.items.length} Topik Terpopuler{" "}
									{search.period === "week" ? "Minggu Ini" : "Bulan Ini"}
								</h2>
								<p className="mt-0.5 text-xs text-subtle-foreground">
									Berdasarkan frekuensi kemunculan dan jumlah dukungan
								</p>
							</div>
							{list.trend !== null && (
								<span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-medium text-success-strong">
									<TrendingUp className="size-3.5" />
									{formatTrend(list.trend)} dari {periodLabel} lalu
								</span>
							)}
						</div>

						{list.items.length === 0 ? (
							<p className="p-8 text-center text-sm text-muted-foreground">
								Belum ada topik untuk periode ini.
							</p>
						) : (
							list.items.map((item) => (
								<TopicRow
									key={item.id}
									item={item}
									maxCount={maxCount}
									search={search}
								/>
							))
						)}
					</Card>

					<TopicSidebar list={list} />
				</div>
			</div>
		</TooltipProvider>
	);
}
