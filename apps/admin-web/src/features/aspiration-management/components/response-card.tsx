import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { MessageSquare } from "lucide-react";
import { useState } from "react";
import { errorMessage } from "#/lib/api";
import { useSaveOfficialResponseMutation } from "../mutations";
import type { AspirationDetail } from "../types";

const RESPONSE_MAX_LENGTH = 1000;

export function ResponseCard({
	aspiration,
	cardClass,
}: {
	aspiration: AspirationDetail;
	cardClass: string;
}) {
	const [text, setText] = useState(aspiration.officialResponse ?? "");
	const saveMutation = useSaveOfficialResponseMutation();
	const [error, setError] = useState<string | null>(null);
	const busy = saveMutation.isPending;
	const canSubmit = text.trim().length > 0 && !busy;

	async function handleSubmit() {
		setError(null);
		try {
			await saveMutation.mutateAsync({ id: aspiration.id, text });
		} catch (caught) {
			setError(errorMessage(caught));
		}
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
