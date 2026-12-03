import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import {
	ChevronRight,
	ChevronUp,
	Megaphone,
	MessageCircle,
	Plus,
} from "lucide-react";
import { getModeration, HANDLING_LABEL, HANDLING_TONE } from "../status";
import type { DashboardAspiration } from "../types";
import { StatusPill } from "./status-pill";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	timeZone: "Asia/Jakarta",
});

export function MyAspirationsCard({ items }: { items: DashboardAspiration[] }) {
	const recent = items.slice(0, 4);

	return (
		<Card className="gap-0 border border-border p-0 shadow-card ring-0">
			<div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
				<div>
					<h2 className="font-heading text-lg font-semibold">
						Aspirasi Terbaru Saya
					</h2>
					<p className="mt-0.5 text-xs text-muted-foreground">
						{recent.length === 0
							? "Belum ada aspirasi"
							: "Aspirasi yang Anda kirimkan"}
					</p>
				</div>
				<Link
					to="/my-aspirations"
					className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-action-strong hover:underline"
				>
					Aspirasi Saya
					<ChevronRight className="size-3.5" aria-hidden />
				</Link>
			</div>

			{recent.length === 0 ? (
				<EmptyState />
			) : (
				<ul className="divide-y divide-border">
					{recent.map((item) => (
						<AspirationRow key={item.id} item={item} />
					))}
				</ul>
			)}
		</Card>
	);
}

function AspirationRow({ item }: { item: DashboardAspiration }) {
	const isRejected = item.handlingStatus === "rejected";
	const moderation = getModeration(item);

	const content = (
		<div className="flex items-start gap-3 px-5 py-4">
			<div className="min-w-0 flex-1">
				<div className="flex flex-wrap items-center gap-1.5">
					<StatusPill tone="brand">{item.category.name}</StatusPill>
					{moderation && (
						<StatusPill tone={moderation.tone}>{moderation.label}</StatusPill>
					)}
					{!isRejected && (
						<StatusPill tone={HANDLING_TONE[item.handlingStatus] ?? "muted"}>
							{HANDLING_LABEL[item.handlingStatus] ?? item.handlingStatus}
						</StatusPill>
					)}
				</div>
				<h3 className="mt-2 font-heading text-sm font-semibold text-foreground">
					{item.title}
				</h3>
				<div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
					<span>{dateFormatter.format(new Date(item.createdAt))}</span>
					<span className="inline-flex items-center gap-1">
						<ChevronUp className="size-3" aria-hidden />
						{item.voteCount} dukungan
					</span>
					<span className="inline-flex items-center gap-1">
						<MessageCircle className="size-3" aria-hidden />
						{item.commentCount} komentar
					</span>
				</div>
				{item.rejectionReason && (
					<p className="mt-2 rounded-lg bg-destructive-soft px-2.5 py-2 text-xs text-destructive-strong">
						<span className="font-medium">Alasan penolakan: </span>
						{item.rejectionReason}
					</p>
				)}
			</div>
			{!isRejected && (
				<span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-muted text-subtle-foreground">
					<ChevronRight className="size-4" aria-hidden />
				</span>
			)}
		</div>
	);

	if (isRejected) return <li>{content}</li>;

	return (
		<li>
			<Link
				to="/aspirations/$aspirationId"
				params={{ aspirationId: item.id }}
				className="block transition hover:bg-muted/40"
			>
				{content}
			</Link>
		</li>
	);
}

function EmptyState() {
	return (
		<div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
			<span className="grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
				<Megaphone className="size-5" aria-hidden />
			</span>
			<div>
				<p className="font-heading text-sm font-semibold">Belum ada aspirasi</p>
				<p className="mt-0.5 text-xs text-muted-foreground">
					Sampaikan aspirasi pertama Anda untuk mulai memantau perkembangannya.
				</p>
			</div>
			<Button asChild size="sm">
				<Link to="/aspirations/new">
					<Plus />
					Sampaikan Aspirasi
				</Link>
			</Button>
		</div>
	);
}
