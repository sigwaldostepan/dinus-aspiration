import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { useState } from "react";
import { formatDate } from "#/lib/format";
import { useAspirationDetail } from "../queries";
import type { AspirationDetail } from "../types";
import { AspirationAttachments } from "./aspiration-attachments";
import { HandlingCard } from "./handling-card";
import { RejectCard } from "./reject-card";
import { RejectDialog } from "./reject-dialog";
import { ResponseCard } from "./response-card";
import { HandlingBadge } from "./status-badge";

const cardClass =
	"gap-0 rounded-[14px] p-0 shadow-card ring-0 border border-border";

export function AspirationDetailPage({
	aspirationId,
}: {
	aspirationId: string;
}) {
	const { data, isPending, error } = useAspirationDetail(aspirationId);
	const [rejectTarget, setRejectTarget] = useState<AspirationDetail | null>(
		null,
	);

	if (isPending) {
		return (
			<p className="py-10 text-center text-xs text-muted-foreground">
				Memuat aspirasi...
			</p>
		);
	}

	if (!data) {
		return (
			<div className="flex flex-col gap-3">
				<BackLink />
				<p role="alert" className="text-xs text-destructive">
					{error?.message ?? "Aspirasi tidak ditemukan."}
				</p>
			</div>
		);
	}

	const authorLabel = data.isAnonymous
		? "Anonim"
		: (data.authorName ?? "Anonim");

	return (
		<div className="flex flex-col gap-3.5">
			<div className="flex flex-col gap-1.5">
				<div className="flex items-center gap-2 text-[11px] text-subtle-foreground">
					<BackLink />
					<span className="text-muted-foreground">/</span>
					<span className="text-muted-foreground">{data.id.slice(0, 8)}</span>
				</div>
				<header className="flex flex-wrap items-start justify-between gap-3">
					<div className="flex flex-col gap-0.5">
						<h1 className="font-heading text-[22px] font-bold text-foreground">
							Detail Aspirasi
						</h1>
						<p className="text-[11px] text-subtle-foreground">
							Diajukan {formatDate(data.createdAt)} oleh {authorLabel}
						</p>
					</div>
				</header>
			</div>

			<div className="grid items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_344px]">
				<div className="flex flex-col gap-3.5">
					<Card className={cardClass}>
						<div className="flex flex-col gap-2.5 p-5">
							<div className="flex flex-wrap items-center gap-1.5">
								<span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-semibold text-brand">
									<span className="size-1 rounded-full bg-brand" />
									{data.category.name}
								</span>
								<HandlingBadge status={data.handlingStatus} />
							</div>
							<h2 className="font-heading text-[17px] leading-snug font-bold text-foreground">
								{data.title}
							</h2>
							<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
								<p className="text-[11px] text-subtle-foreground">
									{authorLabel}
								</p>
								<p className="text-[11px] text-muted-foreground">
									{formatDate(data.createdAt)}
								</p>
							</div>
							<div className="flex flex-col gap-2.5 pt-1">
								<p className="whitespace-pre-line text-[13px] leading-[1.7] text-subtle-foreground">
									{data.description}
								</p>
							</div>
						</div>
						<AspirationAttachments attachments={data.attachments} />
					</Card>

					<Card className={cardClass}>
						<div className="flex items-center justify-between gap-3 p-5 pb-4">
							<h3 className="font-heading text-sm font-bold text-foreground">
								Dukungan &amp; Diskusi Mahasiswa
							</h3>
							<p className="text-[11px] text-muted-foreground">Segera hadir</p>
						</div>
						<div className="flex flex-col items-center gap-2 border-t border-border px-5 py-10 text-center">
							<span className="grid size-9 place-items-center rounded-full bg-muted text-muted-foreground">
								<MessageSquare className="size-4" />
							</span>
							<p className="text-xs font-semibold text-foreground">
								Diskusi mahasiswa akan segera tersedia
							</p>
							<p className="max-w-xs text-[11px] text-muted-foreground">
								Komentar dan dukungan untuk aspirasi ini belum ditampilkan.
							</p>
						</div>
					</Card>
				</div>

				<div className="flex flex-col gap-3.5">
					<RejectCard
						aspiration={data}
						cardClass={cardClass}
						onReject={() => setRejectTarget(data)}
					/>
					<HandlingCard
						key={data.handlingStatus}
						aspiration={data}
						cardClass={cardClass}
					/>
					<ResponseCard
						key={data.officialResponseAt ?? "none"}
						aspiration={data}
						cardClass={cardClass}
					/>
				</div>
			</div>

			<RejectDialog
				aspiration={rejectTarget}
				onOpenChange={(open) => {
					if (!open) setRejectTarget(null);
				}}
				onRejected={() => setRejectTarget(null)}
			/>
		</div>
	);
}

function BackLink() {
	return (
		<Link
			to="/aspirations"
			className="flex w-fit items-center gap-1.5 font-medium text-subtle-foreground hover:text-foreground"
		>
			<ArrowLeft className="size-3" />
			Kembali ke Manajemen Aspirasi
		</Link>
	);
}
