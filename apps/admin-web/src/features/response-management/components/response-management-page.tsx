import { useEffect, useState } from "react";
import { PAGE_SIZE } from "../constants";
import { daysSince } from "../format";
import { useResponseList, useResponseSidePanels } from "../queries";
import type { ResponseItem, ResponseTab } from "../types";
import { PendingBanner } from "./pending-banner";
import { RespondDialog } from "./respond-dialog";
import { ResponseListCard } from "./response-list-card";
import { ResponseSidebar } from "./response-sidebar";
import { UpdateStatusDialog } from "./update-status-dialog";

export function ResponseManagementPage() {
	const [tab, setTab] = useState<ResponseTab>("all");
	const [query, setQuery] = useState("");
	const [q, setQ] = useState("");
	const [page, setPage] = useState(1);
	const [respondTarget, setRespondTarget] = useState<ResponseItem | null>(null);
	const [statusTarget, setStatusTarget] = useState<ResponseItem | null>(null);

	useEffect(() => {
		const timer = setTimeout(() => {
			setQ(query.trim());
			setPage(1);
		}, 300);
		return () => clearTimeout(timer);
	}, [query]);

	const {
		data: list,
		isPending,
		isFetching,
		error,
	} = useResponseList({
		q: q || undefined,
		tab,
		sort: "newest",
		page,
		pageSize: PAGE_SIZE,
	});
	const { summary, activity } = useResponseSidePanels();

	const items = list?.items ?? [];
	const total = list?.total ?? 0;
	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const start = total ? (page - 1) * PAGE_SIZE + 1 : 0;
	const end = Math.min(page * PAGE_SIZE, total);

	const pending = summary?.pendingCount ?? 0;
	const oldestDays = summary?.oldestPendingAt
		? daysSince(summary.oldestPendingAt)
		: null;

	function selectTab(next: ResponseTab) {
		setTab(next);
		setPage(1);
	}

	function reload() {
		setRespondTarget(null);
		setStatusTarget(null);
	}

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
				<PendingBanner
					pending={pending}
					oldestDays={oldestDays}
					onShowUnanswered={() => selectTab("unanswered")}
				/>
			)}

			<div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
				<div className="flex min-w-0 flex-col gap-3">
					<ResponseListCard
						tab={tab}
						query={query}
						counts={list?.counts ?? null}
						items={items}
						total={total}
						page={page}
						totalPages={totalPages}
						start={start}
						end={end}
						loading={isPending || isFetching}
						error={error?.message ?? null}
						onTabChange={selectTab}
						onQueryChange={setQuery}
						onPageChange={setPage}
						onRespond={setRespondTarget}
						onUpdateStatus={setStatusTarget}
					/>
				</div>

				<ResponseSidebar summary={summary} activity={activity} />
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
