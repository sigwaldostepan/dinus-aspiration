import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Input } from "@dinus-aspiration/ui/components/input";
import { Link } from "@tanstack/react-router";
import {
	ChevronLeft,
	ChevronRight,
	Eye,
	MessageSquare,
	RefreshCw,
	Search,
	ThumbsUp,
} from "lucide-react";
import { formatDate } from "#/lib/format";
import { tabs } from "../constants";
import type { ResponseCounts, ResponseItem, ResponseTab } from "../types";
import { HandlingPill } from "./handling-pill";

type ResponseListCardProps = {
	tab: ResponseTab;
	query: string;
	counts: ResponseCounts | null;
	items: ResponseItem[];
	total: number;
	page: number;
	totalPages: number;
	start: number;
	end: number;
	loading: boolean;
	error: string | null;
	onTabChange: (tab: ResponseTab) => void;
	onQueryChange: (value: string) => void;
	onPageChange: (page: number) => void;
	onRespond: (item: ResponseItem) => void;
	onUpdateStatus: (item: ResponseItem) => void;
};

export function ResponseListCard({
	tab,
	query,
	counts,
	items,
	total,
	page,
	totalPages,
	start,
	end,
	loading,
	error,
	onTabChange,
	onQueryChange,
	onPageChange,
	onRespond,
	onUpdateStatus,
}: ResponseListCardProps) {
	return (
		<Card className="gap-0 border border-border p-0 shadow-card ring-0">
			<div className="flex flex-col gap-2 border-b border-border px-3 py-2.5 md:flex-row md:items-center md:justify-between md:px-4">
				<div className="-mx-1 flex items-center gap-1 overflow-x-auto px-1">
					{tabs.map((item) => (
						<button
							key={item.key}
							type="button"
							onClick={() => onTabChange(item.key)}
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
						onChange={(event) => onQueryChange(event.target.value)}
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
					<ResponseRow
						key={item.id}
						item={item}
						onRespond={onRespond}
						onUpdateStatus={onUpdateStatus}
					/>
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
						onClick={() => onPageChange(Math.max(1, page - 1))}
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
						onClick={() => onPageChange(Math.min(totalPages, page + 1))}
					>
						<ChevronRight className="size-3.5" />
					</Button>
				</div>
			</div>
		</Card>
	);
}

function ResponseRow({
	item,
	onRespond,
	onUpdateStatus,
}: {
	item: ResponseItem;
	onRespond: (item: ResponseItem) => void;
	onUpdateStatus: (item: ResponseItem) => void;
}) {
	return (
		<li className="flex flex-col gap-3 px-3 py-3 md:flex-row md:items-center md:justify-between md:px-4">
			<div className="flex min-w-0 flex-col gap-1.5">
				<div className="flex flex-wrap items-center gap-1.5">
					<span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[10px] font-semibold text-brand">
						{item.category.name}
					</span>
					<HandlingPill status={item.handlingStatus} />
				</div>
				<Link
					to="/aspirations/$aspirationId"
					params={{ aspirationId: item.id }}
					className="font-heading text-[12px] font-semibold text-foreground hover:text-brand hover:underline"
				>
					{item.title}
				</Link>
				<p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
					<span>Diajukan {formatDate(item.publishedAt ?? item.createdAt)}</span>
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
					onClick={() => onUpdateStatus(item)}
				>
					<RefreshCw className="size-3" />
					Perbarui Status
				</Button>
				<Button
					size="sm"
					className="h-8 gap-1.5 px-2.5 text-[11px]"
					onClick={() => onRespond(item)}
				>
					<MessageSquare className="size-3" />
					{item.officialResponseAt ? "Ubah Tanggapan" : "Tulis Tanggapan"}
				</Button>
			</div>
		</li>
	);
}
