import { Badge } from "@dinus-aspiration/ui/components/badge";
import { Card } from "@dinus-aspiration/ui/components/card";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@dinus-aspiration/ui/components/tooltip";
import { Link, useNavigate } from "@tanstack/react-router";
import {
	ChevronRight,
	FileText,
	KeyRound,
	Layers,
	RefreshCw,
	Sparkles,
	TrendingUp,
} from "lucide-react";
import type { TopicSearch } from "../search-params";
import type {
	TopicList,
	TopicListItem,
	TopicPeriodType,
	TopicSummaryItem,
} from "../types";

const PERIOD_LABEL: Record<TopicPeriodType, string> = {
	week: "Mingguan",
	month: "Bulanan",
};

const PIPELINE_STEPS = [
	{
		title: "Praproses Teks",
		description:
			"Pembersihan, normalisasi, dan penghapusan kata tidak relevan.",
	},
	{
		title: "Ekstraksi Fitur",
		description: "Pembobotan kata kunci (TF-IDF) pada teks aspirasi.",
	},
	{
		title: "Pengelompokan",
		description: "Aspirasi serupa dikelompokkan menjadi satu topik.",
	},
	{
		title: "Agregasi Mingguan",
		description: "Frekuensi topik dihitung per minggu dan bulan.",
	},
];

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	timeZone: "Asia/Jakarta",
});

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "Asia/Jakarta",
});

function formatPeriod(start: string, end: string, type: TopicPeriodType) {
	if (type === "month") {
		return new Intl.DateTimeFormat("id-ID", {
			month: "long",
			year: "numeric",
			timeZone: "Asia/Jakarta",
		}).format(new Date(start));
	}
	const last = new Date(new Date(end).getTime() - 1);
	return `${dateFormatter.format(new Date(start))} – ${dateFormatter.format(last)}`;
}

function formatTrend(value: number | null) {
	if (value === null) return null;
	return `${value > 0 ? "+" : ""}${value}%`;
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

function TopicRow({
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

function SummaryRow({
	icon: Icon,
	label,
	value,
}: {
	icon: typeof FileText;
	label: string;
	value: string;
}) {
	return (
		<div className="flex items-center gap-3 py-2">
			<div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-subtle-foreground">
				<Icon className="size-4" />
			</div>
			<span className="flex-1 text-sm text-subtle-foreground">{label}</span>
			<span className="text-sm font-semibold tabular-nums">{value}</span>
		</div>
	);
}

function PreviousItem({ item }: { item: TopicSummaryItem }) {
	return (
		<div className="flex items-center gap-3 py-1.5 text-sm">
			<span className="w-5 font-medium text-subtle-foreground tabular-nums">
				{String(item.rank).padStart(2, "0")}
			</span>
			<span className="flex-1 truncate">{item.label}</span>
			<span className="font-semibold tabular-nums">{item.aspirationCount}</span>
		</div>
	);
}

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
	const { summary } = list;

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

					<div className="flex flex-col gap-6">
						<Card className="gap-3 border border-border p-5 shadow-card ring-0">
							<h2 className="font-heading text-base font-semibold">
								Ringkasan Analisis
							</h2>
							<div className="flex flex-col divide-y divide-border">
								<SummaryRow
									icon={FileText}
									label="Aspirasi dianalisis"
									value={`${summary.analyzedCount} aspirasi`}
								/>
								<SummaryRow
									icon={Layers}
									label="Jumlah topik terbentuk"
									value={`${summary.topicCount} topik`}
								/>
								<SummaryRow
									icon={KeyRound}
									label="Kata kunci dominan"
									value={`${summary.dominantKeywordCount} kata`}
								/>
								<SummaryRow
									icon={RefreshCw}
									label="Pembaruan terakhir"
									value={
										summary.updatedAt
											? dateTimeFormatter.format(new Date(summary.updatedAt))
											: "-"
									}
								/>
							</div>
						</Card>

						<Card className="gap-3 border border-border p-5 shadow-card ring-0">
							<h2 className="font-heading text-base font-semibold">
								Bagaimana Topik Dibentuk
							</h2>
							<ol className="flex flex-col gap-3">
								{PIPELINE_STEPS.map((step, index) => (
									<li key={step.title} className="flex gap-3">
										<span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-xs font-semibold text-success-strong">
											{index + 1}
										</span>
										<div>
											<p className="text-sm font-semibold">{step.title}</p>
											<p className="text-xs text-subtle-foreground">
												{step.description}
											</p>
										</div>
									</li>
								))}
							</ol>
						</Card>

						<Card className="gap-3 border border-border p-5 shadow-card ring-0">
							<div className="flex items-center justify-between">
								<h2 className="font-heading text-base font-semibold">
									{list.previous.period.type === "week"
										? "Minggu Sebelumnya"
										: "Bulan Sebelumnya"}
								</h2>
								<span className="text-xs text-subtle-foreground">
									{formatPeriod(
										list.previous.period.start,
										list.previous.period.end,
										list.previous.period.type,
									)}
								</span>
							</div>
							{list.previous.items.length === 0 ? (
								<p className="text-sm text-subtle-foreground">
									Belum ada data.
								</p>
							) : (
								<div className="flex flex-col divide-y divide-border">
									{list.previous.items.map((item) => (
										<PreviousItem key={item.id} item={item} />
									))}
								</div>
							)}
						</Card>
					</div>
				</div>
			</div>
		</TooltipProvider>
	);
}
