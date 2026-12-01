import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link, useNavigate } from "@tanstack/react-router";
import {
	ArrowRight,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	MessageCircle,
	PenLine,
} from "lucide-react";
import { useCallback } from "react";
import { HANDLING_LABEL } from "../constants";
import type {
	PublishedAspirationCard,
	PublishedList,
	SearchParams,
} from "../types";
import { AspirationBadge, type BadgeTone } from "./aspiration-badge";
import { FilterPopover } from "./filter-popover";
import { SearchBar } from "./search-bar";
import { SortPopover } from "./sort-popover";

const HANDLING_TONE: Record<string, BadgeTone> = {
	accepted: "info",
	under_review: "info",
	in_progress: "warning",
	completed: "success",
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
});

export function SearchPage({
	list,
	search,
}: {
	list: PublishedList;
	search: SearchParams;
}) {
	const navigate = useNavigate({ from: "/aspirations/" });
	const sort = search.sort ?? "newest";
	const pageCount = Math.max(1, Math.ceil(list.total / list.pageSize));
	const page = list.page;

	const update = useCallback(
		(next: SearchParams) => navigate({ search: next }),
		[navigate],
	);

	const handleSearch = useCallback(
		(q: string) =>
			update({ ...search, q: q.trim() || undefined, page: undefined }),
		[search, update],
	);

	function applyFilters(
		filters: Pick<SearchParams, "categoryId" | "handling">,
	) {
		update({ ...search, ...filters, page: undefined });
	}

	return (
		<div className="mx-auto w-full max-w-6xl px-6 py-8">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h1 className="font-heading text-3xl font-bold">Jelajahi Aspirasi</h1>
					<p className="mt-1 text-sm text-subtle-foreground">
						{list.total.toLocaleString("id-ID")} aspirasi telah dipublikasikan
						oleh pihak kampus.
					</p>
				</div>
				<Link
					to="/aspirations/new"
					className="inline-flex h-9 items-center gap-2 rounded-md bg-action-strong px-4 text-sm font-medium text-white hover:bg-action-strong/90"
				>
					<PenLine className="size-4" />
					Sampaikan Aspirasi
				</Link>
			</div>

			<div className="mt-6 flex flex-wrap items-center gap-2">
				<SearchBar value={search.q ?? ""} onSearch={handleSearch} />
				<FilterPopover
					categories={list.categories}
					search={search}
					onApply={applyFilters}
				/>
				<SortPopover
					sort={sort}
					onChange={(value) =>
						update({ ...search, sort: value, page: undefined })
					}
				/>
			</div>

			<div className="mt-6 flex flex-col gap-3">
				{list.items.length === 0 ? (
					<p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
						Tidak ada aspirasi yang cocok dengan filter ini.
					</p>
				) : (
					list.items.map((item) => <AspirationCard key={item.id} item={item} />)
				)}

				{pageCount > 1 && (
					<nav
						aria-label="Halaman"
						className="flex items-center justify-between pt-2 text-sm"
					>
						<span className="text-xs text-muted-foreground">
							Menampilkan {(page - 1) * list.pageSize + 1}–
							{Math.min(page * list.pageSize, list.total)} dari{" "}
							{list.total.toLocaleString("id-ID")} aspirasi
						</span>
						<div className="flex items-center gap-1">
							<Button
								variant="outline"
								size="icon"
								disabled={page <= 1}
								onClick={() =>
									update({
										...search,
										page: page - 1 > 1 ? page - 1 : undefined,
									})
								}
								aria-label="Halaman sebelumnya"
							>
								<ChevronLeft className="size-4" />
							</Button>
							<span className="px-2 text-sm tabular-nums">
								{page} / {pageCount}
							</span>
							<Button
								variant="outline"
								size="icon"
								disabled={page >= pageCount}
								onClick={() => update({ ...search, page: page + 1 })}
								aria-label="Halaman berikutnya"
							>
								<ChevronRight className="size-4" />
							</Button>
						</div>
					</nav>
				)}
			</div>
		</div>
	);
}

function AspirationCard({ item }: { item: PublishedAspirationCard }) {
	return (
		<Card className="flex-row gap-4 border border-border p-5 shadow-card ring-0">
			<div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-lg border border-border py-2">
				<ChevronUp className="size-4 text-action-strong" />
				<span className="font-heading text-lg font-bold tabular-nums">
					{item.voteCount}
				</span>
				<span className="text-[11px] text-muted-foreground">dukungan</span>
			</div>
			<div className="flex min-w-0 flex-1 flex-col gap-2">
				<div className="flex flex-wrap gap-2">
					<AspirationBadge tone="brand">{item.category.name}</AspirationBadge>
					<AspirationBadge tone="success">Dipublikasikan</AspirationBadge>
					{item.handlingStatus && (
						<AspirationBadge
							tone={HANDLING_TONE[item.handlingStatus] ?? "muted"}
						>
							{HANDLING_LABEL[item.handlingStatus] ?? item.handlingStatus}
						</AspirationBadge>
					)}
				</div>
				<h2 className="font-heading text-lg font-semibold">{item.title}</h2>
				<p className="line-clamp-2 text-sm text-subtle-foreground">
					{item.description}
				</p>
				<div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
					<span>{item.author.name ?? "Anonim"}</span>
					{item.publishedAt && (
						<span>{dateFormatter.format(new Date(item.publishedAt))}</span>
					)}
					<span className="ml-auto flex items-center gap-1">
						<MessageCircle className="size-3.5" />
						{item.commentCount} komentar
					</span>
					<Link
						to="/aspirations/$aspirationId"
						params={{ aspirationId: item.id }}
						className="flex items-center gap-1 font-medium text-action-strong hover:underline"
					>
						Baca aspirasi
						<ArrowRight className="size-3.5" />
					</Link>
				</div>
			</div>
		</Card>
	);
}
