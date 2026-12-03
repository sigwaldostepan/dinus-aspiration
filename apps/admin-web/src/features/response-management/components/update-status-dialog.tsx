import { Button } from "@dinus-aspiration/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@dinus-aspiration/ui/components/dialog";
import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { ApiError } from "#/lib/api";
import { useUpdateResponseHandlingMutation } from "../mutations";
import type { HandlingStatus, ResponseItem } from "../types";

const STATUS_OPTIONS: { value: HandlingStatus; label: string }[] = [
	{ value: "under_review", label: "Dalam Peninjauan" },
	{ value: "in_progress", label: "Sedang Diproses" },
	{ value: "completed", label: "Selesai" },
];

type UpdateStatusDialogProps = {
	item: ResponseItem | null;
	onOpenChange: (open: boolean) => void;
	onUpdated: () => void;
};

export function UpdateStatusDialog({
	item,
	onOpenChange,
	onUpdated,
}: UpdateStatusDialogProps) {
	const updateMutation = useUpdateResponseHandlingMutation();
	const [status, setStatus] = useState<HandlingStatus | null>(null);
	const [error, setError] = useState<string | null>(null);
	const busy = updateMutation.isPending;

	// biome-ignore lint/correctness/useExhaustiveDependencies: start from the current status whenever a different aspiration opens
	useEffect(() => {
		if (!item) return;
		setStatus(item.handlingStatus === "accepted" ? null : item.handlingStatus);
		setError(null);
	}, [item?.id]);

	const canSubmit = status !== null && status !== item?.handlingStatus;

	async function handleConfirm() {
		if (!item || !status) return;
		setError(null);
		try {
			await updateMutation.mutateAsync({ id: item.id, handlingStatus: status });
		} catch (caught) {
			if (caught instanceof ApiError) setError(caught.message);
			else throw caught;
			return;
		}
		onUpdated();
	}

	return (
		<Dialog open={item !== null} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<div className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
						<RefreshCw className="size-5" />
					</div>
					<DialogTitle className="font-heading text-lg font-bold">
						Perbarui Status
					</DialogTitle>
					<DialogDescription>
						Status penanganan akan terlihat oleh mahasiswa pada aspirasi ini.
					</DialogDescription>
				</DialogHeader>

				{item && (
					<div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-3">
						<p className="font-heading text-xs font-semibold text-foreground">
							{item.title}
						</p>
						<p className="text-[10px] text-muted-foreground">
							{item.category.name}
						</p>
					</div>
				)}

				<fieldset className="flex flex-col gap-2">
					<legend className="sr-only">Status penanganan</legend>
					{STATUS_OPTIONS.map((option) => {
						const selected = status === option.value;
						return (
							<label
								key={option.value}
								className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-xs transition-colors ${
									selected
										? "border-brand bg-brand-soft font-semibold text-brand"
										: "border-border bg-card text-foreground hover:bg-muted"
								}`}
							>
								<input
									type="radio"
									name="handling-status"
									value={option.value}
									checked={selected}
									onChange={() => setStatus(option.value)}
									className="size-3.5 accent-brand"
								/>
								{option.label}
							</label>
						);
					})}
				</fieldset>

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
						{busy ? "Menyimpan..." : "Simpan Status"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
