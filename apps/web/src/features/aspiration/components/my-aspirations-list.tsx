import { Link } from "@tanstack/react-router";
import { ChevronRight, ChevronUp, MessageCircle, X } from "lucide-react";
import type { MyAspiration } from "../types";
import { AspirationBadge, type BadgeTone } from "./aspiration-badge";

const HANDLING_LABEL: Record<string, string> = {
	accepted: "Diterima",
	under_review: "Dalam Peninjauan",
	in_progress: "Sedang Diproses",
	completed: "Selesai",
	rejected: "Ditolak",
};

const HANDLING_TONE: Record<string, BadgeTone> = {
	accepted: "success",
	under_review: "info",
	in_progress: "warning",
	completed: "success",
	rejected: "destructive",
};

const HANDLING_STEP: Record<string, number> = {
	accepted: 1,
	under_review: 2,
	in_progress: 3,
	completed: 4,
};

const PENDING_STATUSES = new Set(["under_review", "in_progress"]);

const PROGRESS_STEPS = [1, 2, 3, 4];

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
});

function getProgressStep(item: MyAspiration) {
	if (item.handlingStatus === "rejected") return 2;
	return HANDLING_STEP[item.handlingStatus] ?? 2;
}

function segmentClass(segment: number, step: number, status: string) {
	if (segment > step) return "bg-muted";
	if (status === "rejected" && segment === 2) return "bg-destructive";
	if (segment === step && PENDING_STATUSES.has(status)) return "bg-warning";
	return "bg-action-strong";
}

export function MyAspirationsList({ items }: { items: MyAspiration[] }) {
	if (items.length === 0)
		return (
			<p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
				Anda belum pernah mengirimkan aspirasi.
			</p>
		);

	return (
		<ul className="space-y-4">
			{items.map((item) => (
				<li key={item.id}>
					<AspirationCard item={item} />
				</li>
			))}
		</ul>
	);
}

function AspirationCard({ item }: { item: MyAspiration }) {
	const isRejected = item.handlingStatus === "rejected";
	const step = getProgressStep(item);

	const content = (
		<>
			<div className="flex flex-wrap items-center gap-2 text-xs">
				<AspirationBadge tone="brand">{item.category.name}</AspirationBadge>
				{item.isAnonymous && (
					<AspirationBadge tone="muted">Anonim</AspirationBadge>
				)}
				<AspirationBadge tone={HANDLING_TONE[item.handlingStatus] ?? "muted"}>
					{HANDLING_LABEL[item.handlingStatus] ?? item.handlingStatus}
				</AspirationBadge>
				<span className="ml-auto flex items-center gap-1 text-subtle-foreground">
					{dateFormatter.format(new Date(item.createdAt))}
					{!isRejected && <ChevronRight className="size-4" />}
				</span>
			</div>
			<h3 className="mt-3 font-heading text-base font-semibold">
				{item.title}
			</h3>
			<p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
				{item.description}
			</p>
			<div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-subtle-foreground">
				<span className="inline-flex items-center gap-1">
					<ChevronUp className="size-3.5" />
					{item.voteCount} dukungan
				</span>
				<span className="inline-flex items-center gap-1">
					<MessageCircle className="size-3.5" />
					{item.commentCount} komentar
				</span>
				{item.attachments.length > 0 && (
					<span>{item.attachments.length} lampiran</span>
				)}
			</div>
			<div className="mt-4 flex items-center gap-3 text-xs text-subtle-foreground">
				<span className="shrink-0">
					Status saat ini:{" "}
					<span className="font-medium text-foreground">
						{HANDLING_LABEL[item.handlingStatus] ?? item.handlingStatus}
					</span>
				</span>
				<div className="grid flex-1 grid-cols-4 gap-1">
					{PROGRESS_STEPS.map((n) => (
						<span
							key={n}
							className={`h-1.5 rounded-full ${segmentClass(n, step, item.handlingStatus)}`}
						/>
					))}
				</div>
			</div>
			{item.rejectionReason && (
				<div className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
					<p className="flex items-center gap-1 text-xs font-medium">
						<X className="size-3.5" />
						Alasan penolakan
					</p>
					<p className="mt-1">{item.rejectionReason}</p>
				</div>
			)}
		</>
	);

	if (isRejected)
		return <div className="block rounded-xl border bg-card p-5">{content}</div>;

	return (
		<Link
			to="/aspirations/$aspirationId"
			params={{ aspirationId: item.id }}
			className="block rounded-xl border bg-card p-5 transition hover:shadow-sm"
		>
			{content}
		</Link>
	);
}
