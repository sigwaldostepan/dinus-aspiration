import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Paperclip } from "lucide-react";
import { useState } from "react";
import { errorMessage } from "#/lib/api";
import { useUpdateHandlingMutation } from "../mutations";
import type { ActiveHandlingStatus, AspirationDetail } from "../types";

const HANDLING_OPTIONS: { key: ActiveHandlingStatus; label: string }[] = [
	{ key: "accepted", label: "Diterima" },
	{ key: "under_review", label: "Dalam Peninjauan" },
	{ key: "in_progress", label: "Sedang Diproses" },
	{ key: "completed", label: "Selesai" },
];

export function HandlingCard({
	aspiration,
	cardClass,
}: {
	aspiration: AspirationDetail;
	cardClass: string;
}) {
	const [selected, setSelected] = useState<ActiveHandlingStatus>(
		aspiration.handlingStatus === "rejected"
			? "accepted"
			: aspiration.handlingStatus,
	);
	const updateMutation = useUpdateHandlingMutation();
	const [error, setError] = useState<string | null>(null);
	const busy = updateMutation.isPending;
	const changed = selected !== aspiration.handlingStatus;

	async function handleSave() {
		setError(null);
		try {
			await updateMutation.mutateAsync({
				id: aspiration.id,
				handlingStatus: selected,
			});
		} catch (caught) {
			setError(errorMessage(caught));
		}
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
