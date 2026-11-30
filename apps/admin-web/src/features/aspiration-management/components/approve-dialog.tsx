import { Button } from "@dinus-aspiration/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@dinus-aspiration/ui/components/dialog";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { formatDate } from "#/lib/format";
import { approveAspiration } from "../api";
import type { AdminAspiration } from "../types";

type ApproveDialogProps = {
	aspiration: AdminAspiration | null;
	onOpenChange: (open: boolean) => void;
	onApproved: () => void;
};

export function ApproveDialog({
	aspiration,
	onOpenChange,
	onApproved,
}: ApproveDialogProps) {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function handleConfirm() {
		if (!aspiration) return;
		setBusy(true);
		setError(null);
		const result = await approveAspiration(aspiration.id);
		setBusy(false);
		if (!result.ok) {
			setError(result.message);
			return;
		}
		onApproved();
	}

	return (
		<Dialog open={aspiration !== null} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<div className="grid size-10 place-items-center rounded-xl bg-success-soft text-success">
						<CircleCheck className="size-5" />
					</div>
					<DialogTitle className="font-heading text-lg font-bold">
						Publikasikan Aspirasi?
					</DialogTitle>
					<DialogDescription>
						Aspirasi ini akan terlihat oleh seluruh mahasiswa di halaman
						Jelajahi Aspirasi.
					</DialogDescription>
				</DialogHeader>

				{aspiration && (
					<div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs">
						<p className="font-heading font-semibold text-foreground">
							{aspiration.title}
						</p>
						<div className="flex items-center justify-between gap-3">
							<span className="text-muted-foreground">Kategori</span>
							<span className="font-medium text-foreground">
								{aspiration.category.name}
							</span>
						</div>
						<div className="flex items-center justify-between gap-3">
							<span className="text-muted-foreground">Penulis</span>
							<span className="font-medium text-foreground">
								{aspiration.isAnonymous
									? "Anonim"
									: (aspiration.authorName ?? "Anonim")}
							</span>
						</div>
						<div className="flex items-center justify-between gap-3">
							<span className="text-muted-foreground">Diajukan</span>
							<span className="font-medium text-foreground">
								{formatDate(aspiration.createdAt)}
							</span>
						</div>
					</div>
				)}

				<p className="rounded-lg bg-warning-soft px-3 py-2 text-[11px] text-warning-strong">
					Status moderasi berubah menjadi “Dipublikasikan”. Penanganan tetap
					dapat diperbarui setelahnya.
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
					<Button onClick={handleConfirm} disabled={busy}>
						{busy ? "Memproses..." : "Setujui dan Publikasikan"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
