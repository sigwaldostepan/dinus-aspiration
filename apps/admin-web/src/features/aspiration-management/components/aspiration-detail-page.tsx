import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import {
	ArrowLeft,
	Ban,
	ExternalLink,
	FileText,
	Image,
	MessageSquare,
	Paperclip,
	Shield,
} from "lucide-react";
import { useEffect, useState } from "react";
import { formatDate } from "#/lib/format";
import { getAspiration, saveOfficialResponse, updateHandling } from "../api";
import type { ActiveHandlingStatus, AspirationDetail } from "../types";
import { RejectDialog } from "./reject-dialog";
import { HandlingBadge } from "./status-badge";

const HANDLING_OPTIONS: { key: ActiveHandlingStatus; label: string }[] = [
	{ key: "accepted", label: "Diterima" },
	{ key: "under_review", label: "Dalam Peninjauan" },
	{ key: "in_progress", label: "Sedang Diproses" },
	{ key: "completed", label: "Selesai" },
];

const RESPONSE_MAX_LENGTH = 1000;

const cardClass =
	"gap-0 rounded-[14px] p-0 shadow-card ring-0 border border-border";

function formatSize(bytes: number) {
	if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

type AspirationDetailPageProps = {
	aspirationId: string;
};

export function AspirationDetailPage({
	aspirationId,
}: AspirationDetailPageProps) {
	const [data, setData] = useState<AspirationDetail | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [refresh, setRefresh] = useState(0);
	const [rejectTarget, setRejectTarget] = useState<AspirationDetail | null>(
		null,
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: refresh re-runs the fetch after reject
	useEffect(() => {
		let cancelled = false;
		setLoading(true);

		getAspiration(aspirationId).then((result) => {
			if (cancelled) return;
			setLoading(false);
			if (!result.ok) {
				setData(null);
				setError(result.message);
				return;
			}
			setError(null);
			setData(result.data);
		});

		return () => {
			cancelled = true;
		};
	}, [aspirationId, refresh]);

	function reload() {
		setRejectTarget(null);
		setRefresh((value) => value + 1);
	}

	if (loading && !data) {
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
					{error ?? "Aspirasi tidak ditemukan."}
				</p>
			</div>
		);
	}

	const isRejected = data.handlingStatus === "rejected";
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

						{data.attachments.length > 0 && (
							<div className="flex flex-col gap-2 border-t border-border p-5">
								<p className="text-[11px] font-semibold text-muted-foreground">
									Lampiran Pendukung ({data.attachments.length})
								</p>
								<div className="grid gap-2 sm:grid-cols-2">
									{data.attachments.map((file) => {
										const Icon =
											file.type === "application/pdf" ? FileText : Image;
										return (
											<a
												key={file.id}
												href={file.url}
												target="_blank"
												rel="noreferrer"
												className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-muted/40 px-3 py-2.5 transition-colors hover:bg-muted"
											>
												<span className="flex min-w-0 items-center gap-2.5">
													<span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-foreground">
														<Icon className="size-4" />
													</span>
													<span className="flex min-w-0 flex-col">
														<span className="truncate text-xs font-medium text-foreground">
															{file.name}
														</span>
														<span className="text-[10px] text-muted-foreground">
															{formatSize(file.size)}
														</span>
													</span>
												</span>
												<ExternalLink className="size-3.5 shrink-0 text-brand" />
											</a>
										);
									})}
								</div>
							</div>
						)}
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
					<Card className={cardClass}>
						<div className="flex flex-col gap-3 p-[18px]">
							<div className="flex items-center justify-between gap-2">
								<div className="flex items-center gap-2">
									<span className="grid size-6 place-items-center rounded-md bg-destructive-soft text-destructive">
										<Shield className="size-3.5" />
									</span>
									<h3 className="font-heading text-[13px] font-bold text-foreground">
										Penolakan
									</h3>
								</div>
							</div>
							{isRejected && data.rejectionReason && (
								<p className="rounded-lg bg-destructive-soft px-3 py-2 text-[11px] text-destructive-strong">
									Alasan penolakan: {data.rejectionReason}
								</p>
							)}
							<Button
								className="h-9 w-full gap-2 rounded-[10px] bg-destructive-soft text-sm text-destructive hover:bg-destructive-soft/80"
								disabled={isRejected}
								onClick={() => setRejectTarget(data)}
							>
								<Ban className="size-3.5" />
								{isRejected ? "Sudah Ditolak" : "Tolak Aspirasi"}
							</Button>
							<p className="text-[10px] leading-relaxed text-muted-foreground">
								Penolakan memerlukan alasan yang akan ditampilkan kepada pemilik
								aspirasi. Status dapat diubah kembali di bagian Penanganan.
							</p>
						</div>
					</Card>

					<HandlingCard
						key={data.handlingStatus}
						aspiration={data}
						onSaved={reload}
					/>

					<ResponseCard
						key={data.officialResponseAt ?? "none"}
						aspiration={data}
						onSaved={reload}
					/>
				</div>
			</div>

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

type CardProps = {
	aspiration: AspirationDetail;
	onSaved: () => void;
};

function HandlingCard({ aspiration, onSaved }: CardProps) {
	const [selected, setSelected] = useState<ActiveHandlingStatus>(
		aspiration.handlingStatus === "rejected"
			? "accepted"
			: aspiration.handlingStatus,
	);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const changed = selected !== aspiration.handlingStatus;

	async function handleSave() {
		setBusy(true);
		setError(null);
		const result = await updateHandling(aspiration.id, selected);
		setBusy(false);
		if (!result.ok) {
			setError(result.message);
			return;
		}
		onSaved();
	}

	return (
		<Card className={cardClass}>
			<div className="flex flex-col gap-3 p-[18px]">
				<div className="flex items-center justify-between gap-2">
					<div className="flex items-center gap-2">
						<span className="grid size-6 place-items-center rounded-md bg-info-soft text-info">
							<Paperclip className="size-3.5" />
						</span>
						<h3 className="font-heading text-[13px] font-bold text-foreground">
							Penanganan
						</h3>
					</div>
				</div>
				<div className="flex flex-col gap-1">
					{HANDLING_OPTIONS.map((option) => {
						const checked = selected === option.key;
						return (
							<label
								key={option.key}
								className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs ${
									checked
										? "bg-muted font-semibold text-foreground"
										: "text-muted-foreground"
								}`}
							>
								<input
									type="radio"
									name={`handling-status-${aspiration.id}`}
									value={option.key}
									checked={checked}
									disabled={busy}
									onChange={() => setSelected(option.key)}
									className="size-3 accent-brand"
								/>
								{option.label}
							</label>
						);
					})}
				</div>
				{error && (
					<p role="alert" className="text-[11px] text-destructive">
						{error}
					</p>
				)}
				<Button
					variant="outline"
					className="h-9 w-full gap-2 rounded-[10px] text-sm text-foreground"
					disabled={!changed || busy}
					onClick={handleSave}
				>
					{busy ? "Menyimpan..." : "Perbarui Status"}
				</Button>
			</div>
		</Card>
	);
}

function ResponseCard({ aspiration, onSaved }: CardProps) {
	const [text, setText] = useState(aspiration.officialResponse ?? "");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const canSubmit = text.trim().length > 0 && !busy;

	async function handleSubmit() {
		setBusy(true);
		setError(null);
		const result = await saveOfficialResponse(aspiration.id, text);
		setBusy(false);
		if (!result.ok) {
			setError(result.message);
			return;
		}
		onSaved();
	}

	return (
		<Card className={cardClass}>
			<div className="flex flex-col gap-3 p-[18px]">
				<div className="flex items-center gap-2">
					<span className="grid size-6 place-items-center rounded-md bg-brand-soft text-brand">
						<MessageSquare className="size-3.5" />
					</span>
					<h3 className="font-heading text-[13px] font-bold text-foreground">
						Tanggapan Resmi
					</h3>
				</div>
				<textarea
					value={text}
					onChange={(event) => setText(event.target.value)}
					maxLength={RESPONSE_MAX_LENGTH}
					placeholder="Tulis tanggapan resmi untuk aspirasi ini..."
					disabled={busy}
					className="h-20 resize-none rounded-[10px] border border-border bg-muted/40 px-3 py-2.5 text-[11px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
				/>
				<p className="text-[10px] text-muted-foreground">
					{text.length} / {RESPONSE_MAX_LENGTH}
				</p>
				{error && (
					<p role="alert" className="text-[11px] text-destructive">
						{error}
					</p>
				)}
				<Button
					variant="outline"
					className="h-9 w-full gap-2 rounded-[10px] text-sm text-foreground"
					disabled={!canSubmit}
					onClick={handleSubmit}
				>
					{busy ? "Mengirim..." : "Kirim Tanggapan"}
				</Button>
			</div>
		</Card>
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
