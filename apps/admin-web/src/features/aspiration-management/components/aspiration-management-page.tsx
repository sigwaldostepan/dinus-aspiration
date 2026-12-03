import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Input } from "@dinus-aspiration/ui/components/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@dinus-aspiration/ui/components/table";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@dinus-aspiration/ui/components/tooltip";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Inbox, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { SummaryCard } from "#/components/summary-card";
import { formatDate } from "#/lib/format";
import { listAspirations } from "../api";
import type {
	AdminAspiration,
	AspirationCounts,
	AspirationList,
	HandlingStatus,
} from "../types";
import { RejectDialog } from "./reject-dialog";
import { HandlingBadge } from "./status-badge";

const PAGE_SIZE = 10;

type Tab = "all" | "rejected";

const tabs: { key: Tab; label: string }[] = [
	{ key: "all", label: "Semua" },
	{ key: "rejected", label: "Ditolak" },
];

const selectClass =
	"h-9 rounded-lg border border-input bg-card px-2.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function countFor(key: Tab, counts: AspirationCounts | undefined) {
	if (!counts) return 0;
	return counts[key];
}

export function AspirationManagementPage() {
	const [query, setQuery] = useState("");
	const [q, setQ] = useState("");
	const [categoryId, setCategoryId] = useState("");
	const [handling, setHandling] = useState<HandlingStatus | "">("");
	const [sort, setSort] = useState<"newest" | "oldest">("newest");
	const [page, setPage] = useState(1);
	const [data, setData] = useState<AspirationList | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [refresh, setRefresh] = useState(0);
	const [rejectTarget, setRejectTarget] = useState<AdminAspiration | null>(
		null,
	);

	useEffect(() => {
		const timer = setTimeout(() => {
			setQ(query.trim());
			setPage(1);
		}, 300);
		return () => clearTimeout(timer);
	}, [query]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: refresh re-runs the fetch after reject
	useEffect(() => {
		let cancelled = false;
		setLoading(true);

		listAspirations({
			q: q || undefined,
			categoryId: categoryId || undefined,
			handling: handling || undefined,
			sort,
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
			setData(result.data);
		});

		return () => {
			cancelled = true;
		};
	}, [q, categoryId, handling, sort, page, refresh]);

	const totalPages = data
		? Math.max(1, Math.ceil(data.total / data.pageSize))
		: 1;
	const start = data?.total ? (data.page - 1) * data.pageSize + 1 : 0;
	const end = data ? Math.min(data.page * data.pageSize, data.total) : 0;

	function reload() {
		setRejectTarget(null);
		setRefresh((value) => value + 1);
	}

	function selectTab(key: Tab) {
		setHandling(key === "rejected" ? "rejected" : "");
		setPage(1);
	}

	return (
		<div className="flex flex-col gap-4">
			<header className="flex flex-col gap-1">
				<h1 className="font-heading text-2xl font-bold text-foreground">
					Manajemen Aspirasi
				</h1>
				<p className="text-xs text-subtle-foreground">
					Tinjau dan kelola seluruh aspirasi mahasiswa dalam satu tempat.
				</p>
			</header>

			<section
				className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4"
				aria-label="Ringkasan aspirasi"
			>
				<SummaryCard
					label="Total Aspirasi"
					value={data?.counts.all ?? 0}
					tone="info"
					icon={Inbox}
				/>
				<SummaryCard
					label="Ditolak"
					value={data?.counts.rejected ?? 0}
					tone="danger"
					icon={X}
				/>
			</section>

			<Card className="gap-0 border border-border p-0 shadow-card ring-0">
				<div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2.5">
					<div className="flex flex-wrap items-center gap-1">
						{tabs.map((item) => {
							const active =
								item.key === "rejected"
									? handling === "rejected"
									: handling !== "rejected";
							return (
								<button
									key={item.key}
									type="button"
									onClick={() => selectTab(item.key)}
									className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
										active
											? "bg-brand-soft text-brand"
											: "text-subtle-foreground hover:bg-muted"
									}`}
								>
									{item.label}
									<span
										className={`rounded px-1 text-[10px] ${
											active
												? "bg-white text-brand"
												: "bg-muted text-muted-foreground"
										}`}
									>
										{countFor(item.key, data?.counts)}
									</span>
								</button>
							);
						})}
					</div>
				</div>

				<div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2.5">
					<div className="relative min-w-[200px] flex-1">
						<Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
						<Input
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder="Cari judul atau kata kunci..."
							className="h-9 bg-card pl-8 text-xs"
						/>
					</div>
					<select
						aria-label="Filter kategori"
						value={categoryId}
						onChange={(event) => {
							setCategoryId(event.target.value);
							setPage(1);
						}}
						className={selectClass}
					>
						<option value="">Semua Kategori</option>
						{data?.categories.map((category) => (
							<option key={category.id} value={category.id}>
								{category.name}
							</option>
						))}
					</select>
					<select
						aria-label="Filter status penanganan"
						value={handling}
						onChange={(event) => {
							setHandling(event.target.value as HandlingStatus | "");
							setPage(1);
						}}
						className={selectClass}
					>
						<option value="">Semua Status Penanganan</option>
						<option value="accepted">Diterima</option>
						<option value="under_review">Dalam Peninjauan</option>
						<option value="in_progress">Sedang Diproses</option>
						<option value="completed">Selesai</option>
						<option value="rejected">Ditolak</option>
					</select>
					<select
						aria-label="Urutkan"
						value={sort}
						onChange={(event) => {
							setSort(event.target.value as "newest" | "oldest");
							setPage(1);
						}}
						className={selectClass}
					>
						<option value="newest">Terbaru</option>
						<option value="oldest">Terlama</option>
					</select>
				</div>

				{error && (
					<p role="alert" className="px-4 py-2 text-xs text-destructive">
						{error}
					</p>
				)}

				<Table>
					<TableHeader>
						<TableRow className="bg-muted/40">
							<TableHead className="px-4 text-[9.5px] font-bold tracking-wide text-muted-foreground">
								ASPIRASI
							</TableHead>
							<TableHead className="text-[9.5px] font-bold tracking-wide text-muted-foreground">
								KATEGORI
							</TableHead>
							<TableHead className="text-[9.5px] font-bold tracking-wide text-muted-foreground">
								TANGGAL
							</TableHead>
							<TableHead className="text-[9.5px] font-bold tracking-wide text-muted-foreground">
								PENANGANAN
							</TableHead>
							<TableHead className="px-4 text-right text-[9.5px] font-bold tracking-wide text-muted-foreground">
								AKSI
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{data?.items.length ? (
							data.items.map((item) => (
								<TableRow key={item.id}>
									<TableCell className="max-w-[340px] px-4 py-2.5 whitespace-normal">
										<Link
											to="/aspirations/$aspirationId"
											params={{ aspirationId: item.id }}
											className="block truncate font-heading text-[11.5px] font-semibold text-foreground hover:text-brand hover:underline"
										>
											{item.title}
										</Link>
										<p className="text-[9.5px] text-muted-foreground">
											{item.isAnonymous
												? "Anonim"
												: (item.authorName ?? "Anonim")}
										</p>
									</TableCell>
									<TableCell>
										<span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[10px] font-semibold text-brand">
											{item.category.name}
										</span>
									</TableCell>
									<TableCell className="text-[10.5px] text-subtle-foreground">
										{formatDate(item.createdAt)}
									</TableCell>
									<TableCell>
										<HandlingBadge status={item.handlingStatus} />
									</TableCell>
									<TableCell className="px-4">
										<div className="flex items-center justify-end gap-1">
											<TooltipProvider>
												<Tooltip>
													<TooltipTrigger asChild>
														<Button
															size="icon-xs"
															variant="ghost"
															aria-label={`Tolak ${item.title}`}
															className="text-destructive hover:bg-destructive-soft"
															onClick={() => setRejectTarget(item)}
														>
															<X className="size-3.5" />
														</Button>
													</TooltipTrigger>
													<TooltipContent>Tolak Aspirasi</TooltipContent>
												</Tooltip>
											</TooltipProvider>
										</div>
									</TableCell>
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell
									colSpan={5}
									className="py-10 text-center text-xs text-muted-foreground"
								>
									{loading
										? "Memuat aspirasi..."
										: "Tidak ada aspirasi yang cocok dengan filter."}
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>

				<div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
					<p className="text-[10px] text-muted-foreground">
						Menampilkan {start}–{end} dari {data?.total ?? 0} aspirasi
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
							Halaman {data?.page ?? page} dari {totalPages}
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

			<RejectDialog
				aspiration={rejectTarget}
				onOpenChange={(open) => {
					if (!open) setRejectTarget(null);
				}}
				onRejected={reload}
			/>
		</div>
	);
}
