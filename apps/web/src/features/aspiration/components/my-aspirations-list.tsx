import { Link } from "@tanstack/react-router";
import { ChevronRight, ChevronUp, MessageCircle, X } from "lucide-react";
import type { MyAspiration } from "../types";
import { AspirationBadge, type BadgeTone } from "./aspiration-badge";

const MODERATION_LABEL: Record<string, string> = {
	pending_moderation: "Menunggu Moderasi",
	published: "Dipublikasikan",
	rejected: "Ditolak",
};

const MODERATION_TONE: Record<string, BadgeTone> = {
	pending_moderation: "warning",
	published: "success",
	rejected: "destructive",
};

const HANDLING_LABEL: Record<string, string> = {
	accepted: "Diterima",
	under_review: "Dalam Peninjauan",
	in_progress: "Sedang Diproses",
	completed: "Selesai",
};

const HANDLING_TONE: Record<string, BadgeTone> = {
	accepted: "success",
	under_review: "info",
	in_progress: "warning",
	completed: "success",
};

const HANDLING_STEP: Record<string, number> = {
	accepted: 3,
	under_review: 3,
	in_progress: 3,
	completed: 4,
};

const PROGRESS_STEPS = [1, 2, 3, 4];

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
});

function getProgressStep(item: MyAspiration) {
	if (item.moderationStatus === "pending_moderation") return 1;
	if (item.moderationStatus === "rejected") return 2;
	return HANDLING_STEP[item.handlingStatus ?? ""] ?? 2;
}

function segmentClass(segment: number, step: number, isRejected: boolean) {
	if (segment > step) return "bg-muted";
	if (isRejected && segment === 2) return "bg-destructive";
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
	const isPublished = item.moderationStatus === "published";
	const isRejected = item.moderationStatus === "rejected";
	const step = getProgressStep(item);

	const content = (
		<>
			<div className="flex flex-wrap items-center gap-2 text-xs">
				<AspirationBadge tone="brand">{item.category.name}</AspirationBadge>
				{item.isAnonymous && (
					<AspirationBadge tone="muted">Anonim</AspirationBadge>
				)}
				<AspirationBadge
					tone={MODERATION_TONE[item.moderationStatus] ?? "muted"}
				>
					{MODERATION_LABEL[item.moderationStatus] ?? item.moderationStatus}
				</AspirationBadge>
				{item.handlingStatus && (
					<AspirationBadge tone={HANDLING_TONE[item.handlingStatus] ?? "muted"}>
						{HANDLING_LABEL[item.handlingStatus] ?? item.handlingStatus}
					</AspirationBadge>
				)}
				<span className="ml-auto flex items-center gap-1 text-subtle-foreground">
					{dateFormatter.format(new Date(item.createdAt))}
					{isPublished && <ChevronRight className="size-4" />}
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
				<span className="shrink-0">Progres penanganan</span>
				<div className="grid flex-1 grid-cols-4 gap-1">
					{PROGRESS_STEPS.map((n) => (
						<span
							key={n}
							className={`h-1.5 rounded-full ${segmentClass(n, step, isRejected)}`}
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

	if (!isPublished)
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
