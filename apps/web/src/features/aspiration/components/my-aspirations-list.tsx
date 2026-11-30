import type { Aspiration } from "../types";
import { AspirationBadge, type BadgeTone } from "./aspiration-badge";

const MODERATION_LABEL: Record<string, string> = {
	pending_moderation: "Menunggu Moderasi",
	published: "Dipublikasikan",
	rejected: "Ditolak",
	needs_review: "Perlu Pemeriksaan Lebih Lanjut",
};

const MODERATION_TONE: Record<string, BadgeTone> = {
	pending_moderation: "warning",
	published: "success",
	rejected: "destructive",
	needs_review: "info",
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

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
});

export function MyAspirationsList({ items }: { items: Aspiration[] }) {
	if (items.length === 0)
		return (
			<p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
				Anda belum pernah mengirimkan aspirasi.
			</p>
		);

	return (
		<ul className="space-y-4">
			{items.map((item) => (
				<li key={item.id} className="rounded-xl border bg-card p-5">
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
							<AspirationBadge
								tone={HANDLING_TONE[item.handlingStatus] ?? "muted"}
							>
								{HANDLING_LABEL[item.handlingStatus] ?? item.handlingStatus}
							</AspirationBadge>
						)}
						<span className="ml-auto text-muted-foreground">
							{dateFormatter.format(new Date(item.createdAt))}
						</span>
					</div>
					<h3 className="mt-3 font-heading text-lg font-semibold">
						{item.title}
					</h3>
					<p className="mt-1 text-sm text-muted-foreground">
						{item.description}
					</p>
					{item.rejectionReason && (
						<p className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
							Alasan penolakan: {item.rejectionReason}
						</p>
					)}
					{item.attachments.length > 0 && (
						<p className="mt-3 text-xs text-muted-foreground">
							{item.attachments.length} lampiran
						</p>
					)}
				</li>
			))}
		</ul>
	);
}
