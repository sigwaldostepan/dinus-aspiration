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
import { useEffect, useState } from "react";
import { ApiError } from "#/lib/api";
import { useUpdateTopicDescriptionMutation } from "../mutations";
import type { TopicResult } from "../types";

const MAX_DESCRIPTION = 500;

export function TopicDescriptionDialog({
	topic,
	onOpenChange,
}: {
	topic: TopicResult | null;
	onOpenChange: (open: boolean) => void;
}) {
	const updateMutation = useUpdateTopicDescriptionMutation();
	const [description, setDescription] = useState("");
	const [error, setError] = useState<string | null>(null);
	const busy = updateMutation.isPending;

	// biome-ignore lint/correctness/useExhaustiveDependencies: reset whenever a different topic opens
	useEffect(() => {
		if (!topic) return;
		setDescription(topic.description ?? "");
		setError(null);
	}, [topic?.id]);

	const canSubmit = description.trim().length > 0;

	async function handleSave() {
		if (!topic || !canSubmit) return;
		setError(null);
		try {
			await updateMutation.mutateAsync({
				id: topic.id,
				description: description.trim(),
			});
		} catch (caught) {
			if (caught instanceof ApiError) setError(caught.message);
			else throw caught;
			return;
		}
		onOpenChange(false);
	}

	return (
		<Dialog open={topic !== null} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="font-heading text-lg font-bold">
						Edit Deskripsi Topik
					</DialogTitle>
					<DialogDescription>
						Deskripsi ini tampil di halaman Topik Populer. Perubahan Anda tidak
						akan ditimpa oleh pembuatan topik otomatis.
					</DialogDescription>
				</DialogHeader>

				{topic && (
					<div className="rounded-lg border border-border bg-muted/40 p-3">
						<p className="font-heading text-xs font-semibold text-foreground">
							{topic.label}
						</p>
					</div>
				)}

				<div className="space-y-2">
					<div className="flex items-center justify-between">
						<Label htmlFor="topic-description">Deskripsi *</Label>
						<span className="text-[10px] text-muted-foreground">
							{description.length} / {MAX_DESCRIPTION}
						</span>
					</div>
					<Textarea
						id="topic-description"
						value={description}
						maxLength={MAX_DESCRIPTION}
						onChange={(event) => setDescription(event.target.value)}
						className="min-h-24"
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
					<Button onClick={handleSave} disabled={busy || !canSubmit}>
						{busy ? "Menyimpan..." : "Simpan"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
