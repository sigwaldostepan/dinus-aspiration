import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Input } from "@dinus-aspiration/ui/components/input";
import { Link } from "@tanstack/react-router";
import {
	AlarmClock,
	ChevronLeft,
	ChevronRight,
	Clock,
	Eye,
	MessageSquare,
	RefreshCw,
	Search,
	ThumbsUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { formatDate } from "#/lib/format";
import { getResponseActivity, getResponseSummary, listResponses } from "../api";
import type {
	HandlingStatus,
	ResponseActivity,
	ResponseCounts,
	ResponseItem,
	ResponseSummary,
	ResponseTab,
} from "../types";
import { RespondDialog } from "./respond-dialog";
import { UpdateStatusDialog } from "./update-status-dialog";

const PAGE_SIZE = 10;

const tabs: { key: ResponseTab; label: string }[] = [
	{ key: "all", label: "Semua" },
	{ key: "unanswered", label: "Belum Ditanggapi" },
	{ key: "under_review", label: "Dalam Peninjauan" },
	{ key: "in_progress", label: "Sedang Diproses" },
	{ key: "completed", label: "Selesai" },
];

const handlingLabel: Record<HandlingStatus, string> = {
	accepted: "Diterima",
	under_review: "Dalam Peninjauan",
	in_progress: "Sedang Diproses",
	completed: "Selesai",
};

const handlingTone: Record<HandlingStatus, string> = {
	accepted: "bg-info-soft text-info-strong",
	under_review: "bg-info-soft text-info-strong",
	in_progress: "bg-warning-soft text-warning-strong",
	completed: "bg-success-soft text-success-strong",
};

const handlingDot: Record<HandlingStatus, string> = {
	accepted: "bg-info",
	under_review: "bg-info",
	in_progress: "bg-warning",
	completed: "bg-success",
};

function StatusPill({ status }: { status: HandlingStatus | null }) {
	if (!status) {
		return (
			<span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground whitespace-nowrap">
				<span className="size-1 rounded-full bg-muted-foreground" />
				Belum Ditanggapi
			</span>
		);
	}
	return (
		<span
			className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${handlingTone[status]}`}
		>
			<span className={`size-1 rounded-full ${handlingDot[status]}`} />
			{handlingLabel[status]}
		</span>
	);
}

function daysSince(iso: string) {
	const diff = Date.now() - new Date(iso).getTime();
	return Math.max(0, Math.floor(diff / (24 * 60 * 60 * 1000)));
}

export function ResponseManagementPage() {
	const [tab, setTab] = useState<ResponseTab>("all");
	const [query, setQuery] = useState("");
	const [q, setQ] = useState("");
	const [page, setPage] = useState(1);
	const [items, setItems] = useState<ResponseItem[]>([]);
	const [total, setTotal] = useState(0);
	const [counts, setCounts] = useState<ResponseCounts | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [summary, setSummary] = useState<ResponseSummary | null>(null);
	const [activity, setActivity] = useState<ResponseActivity[]>([]);
	const [refresh, setRefresh] = useState(0);
	const [respondTarget, setRespondTarget] = useState<ResponseItem | null>(null);
	const [statusTarget, setStatusTarget] = useState<ResponseItem | null>(null);

	useEffect(() => {
		const timer = setTimeout(() => {
			setQ(query.trim());
			setPage(1);
		}, 300);
		return () => clearTimeout(timer);
	}, [query]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: refresh re-runs the fetch after a dialog saves
	useEffect(() => {
		let cancelled = false;
		setLoading(true);

		listResponses({
			q: q || undefined,
			tab,
			sort: "newest",
			page,
			pageSize: PAGE_SIZE,
		}).then((result) => {
			if (cancelled) return;
			setLoading(false);
			if (!result.ok) {
				setError(result.message);
				return;
			}
			setError(null);
			setItems(result.data.items);
			setTotal(result.data.total);
			setCounts(result.data.counts);
		});

		return () => {
			cancelled = true;
		};
	}, [q, tab, page, refresh]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: refresh re-runs the side panels after a dialog saves
	useEffect(() => {
		let cancelled = false;
		Promise.all([getResponseSummary(), getResponseActivity(5)]).then(
			([summaryResult, activityResult]) => {
				if (cancelled) return;
				if (summaryResult.ok) setSummary(summaryResult.data);
				if (activityResult.ok) setActivity(activityResult.data);
			},
		);
		return () => {
			cancelled = true;
		};
	}, [refresh]);

	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const start = total ? (page - 1) * PAGE_SIZE + 1 : 0;
	const end = Math.min(page * PAGE_SIZE, total);

	function reload() {
		setRespondTarget(null);
		setStatusTarget(null);
		setRefresh((value) => value + 1);
	}

	const pending = summary?.pendingCount ?? 0;
	const oldestDays =
		summary?.oldestPendingAt !== null && summary?.oldestPendingAt
			? daysSince(summary.oldestPendingAt)
			: null;

	return (
		<div className="flex flex-col gap-4">
			<header className="flex flex-wrap items-start justify-between gap-3">
				<div className="flex flex-col gap-1">
					<h1 className="font-heading text-2xl font-bold text-foreground">
						Tanggapan dan Penanganan
					</h1>
					<p className="text-xs text-subtle-foreground">
						Beri tanggapan resmi dan perbarui progres penanganan aspirasi yang
						sudah dipublikasikan.
					</p>
				</div>
			</header>

			{pending > 0 && (
				<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-warning-soft px-4 py-3">
					<div className="flex items-center gap-3">
						<span className="grid size-7 place-items-center rounded-lg bg-card text-warning">
							<Clock className="size-3.5" />
						</span>
						<div>
							<p className="text-[11px] font-bold text-warning-strong">
								{pending} aspirasi menunggu tanggapan resmi
							</p>
							<p className="text-[9px] text-warning-strong/80">
								{oldestDays !== null
									? `Aspirasi tertua menunggu ${oldestDays} hari`
									: "Belum ada aspirasi tertunda"}{" "}
								· target respons pertama 3 hari kerja
							</p>
						</div>
					</div>
					<button
						type="button"
						onClick={() => {
							setTab("unanswered");
							setPage(1);
						}}
						className="flex items-center gap-1.5 text-[10px] font-semibold text-warning-strong"
					>
						Tampilkan yang belum ditanggapi
						<ChevronRight className="size-3" />
					</button>
				</div>
			)}

			<div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
				<div className="flex min-w-0 flex-col gap-3">
					<Card className="gap-0 border border-border p-0 shadow-card ring-0">
						<div className="flex flex-col gap-2 border-b border-border px-3 py-2.5 md:flex-row md:items-center md:justify-between md:px-4">
							<div className="-mx-1 flex items-center gap-1 overflow-x-auto px-1">
								{tabs.map((item) => (
									<button
										key={item.key}
										type="button"
										onClick={() => {
											setTab(item.key);
											setPage(1);
										}}
										className={`flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
											tab === item.key
												? "bg-brand-soft text-brand"
												: "text-subtle-foreground hover:bg-muted"
										}`}
									>
										{item.label}
										<span
											className={`rounded px-1 text-[10px] ${
												tab === item.key
													? "bg-white text-brand"
													: "bg-muted text-muted-foreground"
											}`}
										>
											{counts?.[item.key] ?? 0}
										</span>
									</button>
								))}
							</div>
							<div className="relative w-full md:w-56">
								<Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
								<Input
									value={query}
									onChange={(event) => setQuery(event.target.value)}
									placeholder="Cari aspirasi..."
									aria-label="Cari aspirasi"
									className="h-9 bg-card pl-8 text-xs"
								/>
							</div>
						</div>

						{error && (
							<p role="alert" className="px-4 py-2 text-xs text-destructive">
								{error}
							</p>
						)}

						<ul className="flex flex-col divide-y divide-border">
							{items.length === 0 && (
								<li className="py-10 text-center text-xs text-muted-foreground">
									{loading
										? "Memuat aspirasi..."
										: "Tidak ada aspirasi yang cocok dengan filter."}
								</li>
							)}
							{items.map((item) => (
								<li
									key={item.id}
									className="flex flex-col gap-3 px-3 py-3 md:flex-row md:items-center md:justify-between md:px-4"
								>
									<div className="flex min-w-0 flex-col gap-1.5">
										<div className="flex flex-wrap items-center gap-1.5">
											<span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[10px] font-semibold text-brand">
												{item.category.name}
											</span>
											<StatusPill status={item.handlingStatus} />
										</div>
										<Link
											to="/aspirations/$aspirationId"
											params={{ aspirationId: item.id }}
											className="font-heading text-[12px] font-semibold text-foreground hover:text-brand hover:underline"
										>
											{item.title}
										</Link>
										<p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
											<span>
												Diajukan{" "}
												{formatDate(item.publishedAt ?? item.createdAt)}
											</span>
											<span className="flex items-center gap-1">
												<RefreshCw className="size-2.5" />
												Diperbarui{" "}
												{item.officialResponseAt
													? formatDate(item.officialResponseAt)
													: "—"}
											</span>
											<span className="flex items-center gap-1">
												<ThumbsUp className="size-2.5" />
												{item.supportCount} dukungan
											</span>
											<span className="flex items-center gap-1">
												<MessageSquare className="size-2.5" />
												{item.commentCount} komentar
											</span>
										</p>
									</div>

									<div className="flex shrink-0 flex-wrap items-center gap-1.5 md:justify-end">
										<Button
											asChild
											variant="ghost"
											size="sm"
											className="h-8 gap-1.5 px-2.5 text-[11px]"
										>
											<Link
												to="/aspirations/$aspirationId"
												params={{ aspirationId: item.id }}
											>
												<Eye className="size-3" />
												Lihat
											</Link>
										</Button>
										<Button
											variant="outline"
											size="sm"
											className="h-8 gap-1.5 px-2.5 text-[11px]"
											onClick={() => setStatusTarget(item)}
										>
											<RefreshCw className="size-3" />
											Perbarui Status
										</Button>
										<Button
											size="sm"
											className="h-8 gap-1.5 px-2.5 text-[11px]"
											onClick={() => setRespondTarget(item)}
										>
											<MessageSquare className="size-3" />
											{item.officialResponseAt
												? "Ubah Tanggapan"
												: "Tulis Tanggapan"}
										</Button>
									</div>
								</li>
							))}
						</ul>

						<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-2.5">
							<p className="text-[10px] text-muted-foreground">
								Menampilkan {start}–{end} dari {total} aspirasi terpublikasi
								{loading && " · memuat..."}
							</p>
							<div className="flex items-center gap-1.5">
								<Button
									variant="outline"
									size="icon-xs"
									aria-label="Halaman sebelumnya"
									disabled={page <= 1}
									onClick={() => setPage((value) => Math.max(1, value - 1))}
								>
									<ChevronLeft className="size-3.5" />
								</Button>
								<span className="text-[10px] text-subtle-foreground">
									Halaman {page} dari {totalPages}
								</span>
								<Button
									variant="outline"
									size="icon-xs"
									aria-label="Halaman berikutnya"
									disabled={page >= totalPages}
									onClick={() =>
										setPage((value) => Math.min(totalPages, value + 1))
									}
								>
									<ChevronRight className="size-3.5" />
								</Button>
							</div>
						</div>
					</Card>
				</div>

				<aside className="flex flex-col gap-4">
					<Card className="gap-3 border border-border p-4 shadow-card ring-0">
						<h2 className="font-heading text-sm font-bold text-foreground">
							Ringkasan Penanganan
						</h2>
						<SummaryRow
							label="Belum Ditanggapi"
							value={pending}
							total={summary?.publishedCount ?? 0}
							tone="bg-muted-foreground"
						/>
						<SummaryRow
							label="Dalam Peninjauan"
							value={summary?.statusCounts.under_review ?? 0}
							total={summary?.publishedCount ?? 0}
							tone="bg-info"
						/>
						<SummaryRow
							label="Sedang Diproses"
							value={summary?.statusCounts.in_progress ?? 0}
							total={summary?.publishedCount ?? 0}
							tone="bg-warning"
						/>
						<SummaryRow
							label="Selesai"
							value={summary?.statusCounts.completed ?? 0}
							total={summary?.publishedCount ?? 0}
							tone="bg-success"
						/>
						<div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-[10px]">
							<span className="text-muted-foreground">
								Rata-rata waktu tanggapan
							</span>
							<span className="font-bold text-brand">
								{summary?.averageResponseDays != null
									? `${summary.averageResponseDays.toLocaleString("id-ID")} hari`
									: "—"}
							</span>
						</div>
					</Card>

					<Card className="gap-3 border border-border p-4 shadow-card ring-0">
						<div className="flex items-center gap-2">
							<span className="grid size-6 place-items-center rounded-md bg-brand-soft text-brand">
								<AlarmClock className="size-3.5" />
							</span>
							<h2 className="font-heading text-sm font-bold text-foreground">
								Pengingat SLA
							</h2>
						</div>
						<ul className="flex flex-col gap-2 text-[10px] text-muted-foreground">
							<li className="flex items-center gap-2">
								<span className="size-1.5 rounded-full bg-warning" />
								Respons pertama maksimal 3 hari kerja
							</li>
							<li className="flex items-center gap-2">
								<span className="size-1.5 rounded-full bg-info" />
								Pembaruan status tiap 5 hari kerja
							</li>
							<li className="flex items-center gap-2">
								<span className="size-1.5 rounded-full bg-success" />
								Aspirasi selesai perlu bukti penanganan
							</li>
						</ul>
					</Card>

					<Card className="gap-3 border border-border p-4 shadow-card ring-0">
						<h2 className="font-heading text-sm font-bold text-foreground">
							Aktivitas Terakhir
						</h2>
						{activity.length === 0 ? (
							<p className="text-[10px] text-muted-foreground">
								Belum ada aktivitas.
							</p>
						) : (
							<ul className="flex flex-col gap-3">
								{activity.map((entry) => (
									<li key={entry.id} className="flex gap-2.5">
										<span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-muted text-brand">
											{entry.officialResponse ? (
												<MessageSquare className="size-2.5" />
											) : (
												<RefreshCw className="size-2.5" />
											)}
										</span>
										<div className="min-w-0 text-[10px]">
											<p className="text-foreground">
												{entry.officialResponse
													? `Tanggapan dikirim untuk “${entry.aspirationTitle}”`
													: entry.handlingStatus
														? `Status diubah menjadi ${handlingLabel[entry.handlingStatus]}`
														: `Diperbarui: “${entry.aspirationTitle}”`}
											</p>
											<p className="text-muted-foreground">
												{formatDate(entry.createdAt)}
												{entry.actorName ? ` · ${entry.actorName}` : ""}
											</p>
										</div>
									</li>
								))}
							</ul>
						)}
					</Card>
				</aside>
			</div>

			<RespondDialog
				item={respondTarget}
				onOpenChange={(open) => {
					if (!open) setRespondTarget(null);
				}}
				onSaved={reload}
			/>
			<UpdateStatusDialog
				item={statusTarget}
				onOpenChange={(open) => {
					if (!open) setStatusTarget(null);
				}}
				onUpdated={reload}
			/>
		</div>
	);
}

function SummaryRow({
	label,
	value,
	total,
	tone,
}: {
	label: string;
	value: number;
	total: number;
	tone: string;
}) {
	const percent = total > 0 ? Math.round((value / total) * 100) : 0;
	return (
		<div className="flex flex-col gap-1.5">
			<div className="flex items-center justify-between text-[10px]">
				<span className="text-muted-foreground">{label}</span>
				<span className="font-semibold text-foreground">{value} aspirasi</span>
			</div>
			<div className="h-1.5 overflow-hidden rounded-full bg-muted">
				<div
					className={`h-full rounded-full ${tone}`}
					style={{ width: `${percent}%` }}
				/>
			</div>
		</div>
	);
}
