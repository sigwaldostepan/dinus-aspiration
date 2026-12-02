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
import { MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDate } from "#/lib/format";
import { saveOfficialResponse } from "../api";
import type { ResponseItem } from "../types";

const MAX_TEXT = 1000;

type RespondDialogProps = {
	item: ResponseItem | null;
	onOpenChange: (open: boolean) => void;
	onSaved: () => void;
};

export function RespondDialog({
	item,
	onOpenChange,
	onSaved,
}: RespondDialogProps) {
	const [text, setText] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: reset whenever a different aspiration opens
	useEffect(() => {
		if (!item) return;
		setText("");
		setError(null);
	}, [item?.id]);

	const canSubmit = text.trim().length > 0;

	async function handleConfirm() {
		if (!item || !canSubmit) return;
		setBusy(true);
		setError(null);
		const result = await saveOfficialResponse(item.id, text.trim());
		setBusy(false);
		if (!result.ok) {
			setError(result.message);
			return;
		}
		onSaved();
	}

	return (
		<Dialog open={item !== null} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<div className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
						<MessageSquare className="size-5" />
					</div>
					<DialogTitle className="font-heading text-lg font-bold">
						Tulis Tanggapan
					</DialogTitle>
					<DialogDescription>
						Tanggapan resmi akan tampil di halaman publik aspirasi ini.
					</DialogDescription>
				</DialogHeader>

				{item && (
					<div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-3">
						<p className="font-heading text-xs font-semibold text-foreground">
							{item.title}
						</p>
						<p className="text-[10px] text-muted-foreground">
							{item.category.name} · Dipublikasikan{" "}
							{item.publishedAt ? formatDate(item.publishedAt) : "—"}
						</p>
					</div>
				)}

				<div className="space-y-2">
					<div className="flex items-center justify-between">
						<Label htmlFor="respond-text">Isi Tanggapan *</Label>
						<span className="text-[10px] text-muted-foreground">
							{text.length} / {MAX_TEXT}
						</span>
					</div>
					<Textarea
						id="respond-text"
						value={text}
						maxLength={MAX_TEXT}
						onChange={(event) => setText(event.target.value)}
						placeholder="Tulis tanggapan resmi untuk aspirasi ini."
						className="min-h-28"
					/>
				</div>

				{error && (
					<p role="alert" className="text-xs text-destructive">
						{error}
					</p>
				)}

				<DialogFooter>
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Batal
					</Button>
					<Button onClick={handleConfirm} disabled={busy || !canSubmit}>
						{busy ? "Menyimpan..." : "Kirim Tanggapan"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
