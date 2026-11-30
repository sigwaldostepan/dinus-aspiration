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
import { ArrowRightLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { mergeCategories } from "../api";
import type { AdminCategory } from "../types";

type MergeDialogProps = {
	open: boolean;
	categories: AdminCategory[];
	onOpenChange: (open: boolean) => void;
	onMerged: (moved: number) => void;
};

export function MergeDialog({
	open,
	categories,
	onOpenChange,
	onMerged,
}: MergeDialogProps) {
	const [sourceId, setSourceId] = useState("");
	const [targetId, setTargetId] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!open) return;
		setSourceId("");
		setTargetId("");
		setError(null);
	}, [open]);

	const source = categories.find((category) => category.id === sourceId);
	const targets = categories.filter((category) => category.id !== sourceId);
	const canSubmit = Boolean(sourceId && targetId && sourceId !== targetId);

	async function handleConfirm() {
		if (!canSubmit) return;
		setBusy(true);
		setError(null);
		const result = await mergeCategories(sourceId, targetId);
		setBusy(false);
		if (!result.ok) {
			setError(result.message);
			return;
		}
		onMerged(result.data.moved);
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<div className="grid size-10 place-items-center rounded-xl bg-warning-soft text-warning">
						<ArrowRightLeft className="size-5" />
					</div>
					<DialogTitle className="font-heading text-lg font-bold">
						Gabungkan Kategori
					</DialogTitle>
					<DialogDescription>
						Semua aspirasi dari kategori sumber dipindahkan ke kategori tujuan,
						lalu kategori sumber dihapus.
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-3">
					<div className="space-y-2">
						<Label htmlFor="merge-source">Kategori Sumber</Label>
						<select
							id="merge-source"
							value={sourceId}
							onChange={(event) => {
								setSourceId(event.target.value);
								if (event.target.value === targetId) setTargetId("");
							}}
							className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
						>
							<option value="">Pilih kategori sumber</option>
							{categories.map((category) => (
								<option key={category.id} value={category.id}>
									{category.name} ({category.aspirationCount})
								</option>
							))}
						</select>
					</div>

					<div className="space-y-2">
						<Label htmlFor="merge-target">Kategori Tujuan</Label>
						<select
							id="merge-target"
							value={targetId}
							onChange={(event) => setTargetId(event.target.value)}
							className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
						>
							<option value="">Pilih kategori tujuan</option>
							{targets.map((category) => (
								<option key={category.id} value={category.id}>
									{category.name}
								</option>
							))}
						</select>
					</div>

					{source && (
						<p className="rounded-lg bg-warning-soft px-3 py-2 text-[11px] text-warning-strong">
							{source.aspirationCount} aspirasi dari “{source.name}” akan
							dipindahkan, lalu kategori tersebut dihapus.
						</p>
					)}

					{error && (
						<p role="alert" className="text-xs text-destructive">
							{error}
						</p>
					)}
				</div>

				<DialogFooter>
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Batal
					</Button>
					<Button onClick={handleConfirm} disabled={busy || !canSubmit}>
						{busy ? "Menggabungkan..." : "Gabungkan"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
