import { Button } from "@dinus-aspiration/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@dinus-aspiration/ui/components/dialog";
import { Label } from "@dinus-aspiration/ui/components/label";
import { Textarea } from "@dinus-aspiration/ui/components/textarea";
import { Ban } from "lucide-react";
import { useEffect, useState } from "react";
import { ApiError } from "#/lib/api";
import { formatDate } from "#/lib/format";
import { useRejectAspirationMutation } from "../mutations";
import type { AdminAspiration } from "../types";

const REASONS = [
	"Duplikat dengan aspirasi lain",
	"Tidak sesuai pedoman aspirasi",
	"Informasi tidak lengkap atau tidak jelas",
	"Lainnya",
] as const;

const MAX_NOTE = 500;

type RejectDialogProps = {
	aspiration: AdminAspiration | null;
	onOpenChange: (open: boolean) => void;
	onRejected: () => void;
};

export function RejectDialog({
	aspiration,
	onOpenChange,
	onRejected,
}: RejectDialogProps) {
	const rejectMutation = useRejectAspirationMutation();
	const [reason, setReason] = useState("");
	const [note, setNote] = useState("");
	const [error, setError] = useState<string | null>(null);
	const busy = rejectMutation.isPending;

	// biome-ignore lint/correctness/useExhaustiveDependencies: reset whenever a different aspiration opens
	useEffect(() => {
		if (!aspiration) return;
		setReason("");
		setNote("");
		setError(null);
	}, [aspiration?.id]);

	const canSubmit = reason.length > 0 && note.trim().length > 0;

	async function handleConfirm() {
		if (!aspiration || !canSubmit) return;
		const message =
			reason === "Lainnya" ? note.trim() : `${reason}. ${note.trim()}`;
		setError(null);
		try {
			await rejectMutation.mutateAsync({ id: aspiration.id, reason: message });
		} catch (caught) {
			if (caught instanceof ApiError) setError(caught.message);
			else throw caught;
			return;
		}
		onRejected();
	}

	return (
		<Dialog open={aspiration !== null} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<div className="grid size-10 place-items-center rounded-xl bg-destructive-soft text-destructive">
						<Ban className="size-5" />
					</div>
					<DialogTitle className="font-heading text-lg font-bold">
						Tolak Aspirasi
					</DialogTitle>
					<DialogDescription>
						Aspirasi akan ditolak dan tidak dipublikasikan. Pemilik aspirasi
						akan melihat alasan penolakan pada halaman Aspirasi Saya.
					</DialogDescription>
				</DialogHeader>

				{aspiration && (
					<div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-3">
						<p className="font-heading text-xs font-semibold text-foreground">
							{aspiration.title}
						</p>
						<p className="text-[10px] text-muted-foreground">
							{aspiration.category.name} · Diajukan{" "}
							{formatDate(aspiration.createdAt)}
						</p>
					</div>
				)}

				<div className="space-y-2">
					<Label htmlFor="reject-reason">Alasan Penolakan *</Label>
					<select
						id="reject-reason"
						value={reason}
						onChange={(event) => setReason(event.target.value)}
						className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
					>
						<option value="">Pilih alasan penolakan</option>
						{REASONS.map((item) => (
							<option key={item} value={item}>
								{item}
							</option>
						))}
					</select>
				</div>

				<div className="space-y-2">
					<div className="flex items-center justify-between">
						<Label htmlFor="reject-note">Catatan untuk Mahasiswa *</Label>
						<span className="text-[10px] text-muted-foreground">
							{note.length} / {MAX_NOTE}
						</span>
					</div>
					<Textarea
						id="reject-note"
						value={note}
						maxLength={MAX_NOTE}
						onChange={(event) => setNote(event.target.value)}
						placeholder="Jelaskan alasan secara jelas agar mahasiswa memahami keputusan ini."
						className="min-h-24"
					/>
				</div>

				<p className="rounded-lg bg-warning-soft px-3 py-2 text-[11px] text-warning-strong">
					Alasan penolakan akan ditampilkan kepada pemilik aspirasi dan tidak
					dapat diubah setelah dikirim.
				</p>

				{error && (
					<p role="alert" className="text-xs text-destructive">
						{error}
					</p>
				)}

				<DialogFooter>
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Batal
					</Button>
					<Button
						variant="destructive"
						onClick={handleConfirm}
						disabled={busy || !canSubmit}
					>
						{busy ? "Memproses..." : "Tolak Aspirasi"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
