import { Button } from "@dinus-aspiration/ui/components/button";
import { DatePicker, type DateRange } from "@dinus-aspiration/ui/date-picker";
import { useRouter } from "@tanstack/react-router";
import {
	CircleCheck,
	Flag,
	Megaphone,
	MessageSquare,
	Pencil,
	Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import type {
	AnalyticsOverview,
	AnalyticsRange,
	CategoryCount,
	FrequencyPoint,
	StatusCount,
	TopicResult,
} from "../types";
import { FrequencyChart } from "./frequency-chart";
import { StatusDonut } from "./status-donut";
import { TopicDescriptionDialog } from "./topic-description-dialog";

export function AnalyticsPage({
	overview,
	categories,
	statuses,
	topics,
	frequency,
	range,
}: {
	overview: AnalyticsOverview;
	categories: CategoryCount[];
	statuses: StatusCount[];
	topics: TopicResult[];
	frequency: FrequencyPoint[];
	range: AnalyticsRange;
}) {
	const router = useRouter();
	const [editing, setEditing] = useState<TopicResult | null>(null);
	const statusCount = (label: StatusCount["label"]) =>
		statuses.find((item) => item.label === label)?.count ?? 0;
	const categoryTotal = categories.reduce((sum, item) => sum + item.count, 0);

	return (
		<div className="flex flex-col gap-5 p-6">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h1 className="font-heading text-2xl font-bold">
						Statistik dan Analytics
					</h1>
					<p className="mt-1 text-sm text-muted-foreground">
						Pantau tren aspirasi, distribusi status, dan topik populer hasil
						analisis Machine Learning.
					</p>
				</div>
				<DatePicker
					value={toDateRange(range)}
					numberOfMonths={2}
					onChange={(next) => {
						if (!next?.from || !next?.to) return;
						const endExclusive = new Date(next.to);
						endExclusive.setDate(endExclusive.getDate() + 1);
						router.navigate({
							to: "/analytics",
							search: {
								from: `${formatDay(next.from)}T00:00:00+07:00`,
								to: `${formatDay(endExclusive)}T00:00:00+07:00`,
							},
						});
					}}
				/>
			</div>

			<div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
				<SummaryTile
					label="Total Aspirasi"
					value={overview.totalAspirations}
					icon={MessageSquare}
					tone="info"
				/>
				<SummaryTile
					label="Dipublikasikan"
					value={overview.publishedAspirations}
					icon={Megaphone}
					tone="success"
				/>
				<SummaryTile
					label="Ditolak"
					value={statusCount("rejected")}
					icon={Flag}
					tone="danger"
				/>
				<SummaryTile
					label="Sedang Diproses"
					value={statusCount("in_progress")}
					icon={Sparkles}
					tone="warning"
				/>
				<SummaryTile
					label="Selesai"
					value={statusCount("completed")}
					icon={CircleCheck}
					tone="success"
				/>
			</div>

			<div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_340px]">
				<div className="flex flex-col gap-5">
					<Panel
						title="Frekuensi pengajuan aspirasi"
						description="Jumlah aspirasi masuk per hari"
					>
						{frequency.length === 0 ? (
							<Empty text="Belum ada aspirasi pada rentang ini." />
						) : (
							<FrequencyChart data={frequency} />
						)}
					</Panel>

					<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
						<Panel title="Distribusi status penanganan">
							{overview.totalAspirations === 0 ? (
								<Empty text="Belum ada aspirasi." />
							) : (
								<StatusDonut statuses={statuses} />
							)}
						</Panel>

						<Panel title="Distribusi per kategori">
							{categories.length === 0 ? (
								<Empty text="Belum ada kategori." />
							) : (
								<ul className="flex flex-col gap-3">
									{categories.map((item) => {
										const percent =
											categoryTotal === 0
												? 0
												: Math.round((item.count / categoryTotal) * 100);
										return (
											<li key={item.id} className="flex flex-col gap-1.5">
												<div className="flex items-center justify-between gap-3 text-xs">
													<span className="truncate">{item.name}</span>
													<span className="shrink-0 tabular-nums text-muted-foreground">
														{item.count} · {percent}%
													</span>
												</div>
												<div className="h-1.5 rounded-full bg-muted">
													<div
														className="h-1.5 rounded-full bg-brand"
														style={{ width: `${percent}%` }}
													/>
												</div>
											</li>
										);
									})}
								</ul>
							)}
						</Panel>
					</div>
				</div>

				<div className="flex flex-col gap-5">
					<Panel title="Top 10 topik" badge={rangeBadge(range)}>
						{topics.length === 0 ? (
							<Empty text="Belum ada topik. Topik dibuat otomatis oleh AI." />
						) : (
							<ol className="flex flex-col divide-y divide-border">
								{topics.map((item, index) => (
									<li key={item.id} className="flex items-start gap-3 py-2.5">
										<span className="w-5 shrink-0 pt-0.5 text-xs font-semibold tabular-nums text-action-strong">
											{String(index + 1).padStart(2, "0")}
										</span>
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-medium">
												{item.label}
											</p>
											{item.description && (
												<p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
													{item.description}
												</p>
											)}
										</div>
										<span className="shrink-0 pt-0.5 text-sm tabular-nums">
											{item.aspirationCount}
										</span>
										<Button
											variant="ghost"
											size="icon-sm"
											aria-label={`Edit deskripsi ${item.label}`}
											onClick={() => setEditing(item)}
										>
											<Pencil className="size-3.5" />
										</Button>
									</li>
								))}
							</ol>
						)}
					</Panel>
				</div>
			</div>

			<TopicDescriptionDialog
				topic={editing}
				onOpenChange={(open) => {
					if (!open) setEditing(null);
				}}
			/>
		</div>
	);
}

const TONE_STYLES = {
	info: "bg-brand-soft text-brand",
	success: "bg-success-soft text-success",
	warning: "bg-warning-soft text-warning",
	danger: "bg-destructive-soft text-destructive",
} as const;

function SummaryTile({
	label,
	value,
	icon: Icon,
	tone,
}: {
	label: string;
	value: number;
	icon: typeof Flag;
	tone: keyof typeof TONE_STYLES;
}) {
	return (
		<div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 shadow-card">
			<div className="flex items-center justify-between gap-2">
				<p className="truncate text-xs text-muted-foreground">{label}</p>
				<div
					className={`grid size-6 shrink-0 place-items-center rounded-md ${TONE_STYLES[tone]}`}
				>
					<Icon className="size-3.5" />
				</div>
			</div>
			<p className="font-heading text-2xl font-bold tabular-nums">{value}</p>
		</div>
	);
}

function Panel({
	title,
	description,
	badge,
	children,
}: {
	title: string;
	description?: string;
	badge?: string;
	children: ReactNode;
}) {
	return (
		<section className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-5 shadow-card">
			<div className="flex items-start justify-between gap-3">
				<div>
					<h2 className="font-heading text-sm font-semibold">{title}</h2>
					{description && (
						<p className="mt-0.5 text-xs text-muted-foreground">
							{description}
						</p>
					)}
				</div>
				{badge && (
					<span className="shrink-0 rounded-full bg-action-soft px-2.5 py-0.5 text-xs font-medium text-action-strong">
						{badge}
					</span>
				)}
			</div>
			<div className="mt-4">{children}</div>
		</section>
	);
}

function Empty({ text }: { text: string }) {
	return <p className="text-sm text-muted-foreground">{text}</p>;
}

function parseDay(value: string | undefined) {
	if (!value) return undefined;
	const [year, month, day] = value.slice(0, 10).split("-").map(Number);
	return new Date(year, month - 1, day);
}

function formatDay(date: Date) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function toDateRange(range: AnalyticsRange): DateRange | undefined {
	if (!range.from || !range.to) return undefined;
	// range.to is exclusive (picked day + 1), so step back to the inclusive end.
	const end = parseDay(range.to);
	if (!end) return undefined;
	end.setDate(end.getDate() - 1);
	return { from: parseDay(range.from), to: end };
}

function rangeBadge(range: AnalyticsRange) {
	if (!range.from || !range.to) return undefined;
	const lastDay = new Date(range.to.slice(0, 10));
	lastDay.setUTCDate(lastDay.getUTCDate() - 1);
	return `${range.from.slice(0, 10)} – ${lastDay.toISOString().slice(0, 10)}`;
}
