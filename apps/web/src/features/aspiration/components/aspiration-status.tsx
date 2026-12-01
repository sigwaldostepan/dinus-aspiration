import { Card } from "@dinus-aspiration/ui/components/card";
import { Building2, CheckCircle2, History } from "lucide-react";
import { useState } from "react";
import { getAspirationResponses } from "../api";
import { HANDLING_LABEL } from "../constants";
import type { TimelineStep } from "../types";
import { AspirationBadge, type BadgeTone } from "./aspiration-badge";

const HANDLING_TONE: Record<string, BadgeTone> = {
	accepted: "success",
	under_review: "info",
	in_progress: "warning",
	completed: "success",
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	hour: "2-digit",
	minute: "2-digit",
});

export function AspirationStatusCard({
	handlingStatus,
	timeline,
}: {
	handlingStatus: string | null;
	timeline: TimelineStep[];
}) {
	const steps = timeline.filter((step) => step.handlingStatus);
	const latest = steps.at(-1);

	return (
		<Card className="gap-3 border border-border p-5 shadow-card ring-0">
			<div className="flex items-center justify-between">
				<h2 className="font-heading text-lg font-semibold">
					Status Penanganan
				</h2>
				{handlingStatus && (
					<AspirationBadge tone={HANDLING_TONE[handlingStatus] ?? "muted"}>
						{HANDLING_LABEL[handlingStatus] ?? handlingStatus}
					</AspirationBadge>
				)}
			</div>
			{steps.length === 0 ? (
				<p className="text-sm text-muted-foreground">
					Belum ada perubahan status penanganan.
				</p>
			) : (
				<ol className="flex flex-col gap-3">
					{steps.map((step) => (
						<li key={step.createdAt} className="flex gap-3 text-sm">
							<CheckCircle2 className="mt-0.5 size-4 text-success" />
							<div>
								<p className="font-medium">
									{HANDLING_LABEL[step.handlingStatus ?? ""] ??
										step.handlingStatus}
								</p>
								<p className="text-xs text-muted-foreground">
									{dateFormatter.format(new Date(step.createdAt))}
								</p>
							</div>
						</li>
					))}
				</ol>
			)}
			{latest && (
				<p className="text-xs text-muted-foreground">
					Terakhir diperbarui {dateFormatter.format(new Date(latest.createdAt))}
				</p>
			)}
		</Card>
	);
}

export function OfficialResponseCard({
	response,
	respondedAt,
	aspirationId,
}: {
	response: string | null;
	respondedAt: string | null;
	aspirationId: string;
}) {
	const [history, setHistory] = useState<TimelineStep[] | null>(null);
	const [open, setOpen] = useState(false);

	async function toggleHistory() {
		if (!open && history === null) {
			const result = await getAspirationResponses(aspirationId);
			if (result.ok) setHistory(result.data);
		}
		setOpen((value) => !value);
	}

	if (!response) return null;

	return (
		<Card className="gap-3 border border-border p-5 shadow-card ring-0">
			<div className="flex items-center gap-2">
				<span className="grid size-7 place-items-center rounded-md bg-brand-soft text-brand">
					<Building2 className="size-4" />
				</span>
				<h2 className="font-heading text-lg font-semibold">
					Tanggapan Resmi Pihak Kampus
				</h2>
			</div>
			<p className="whitespace-pre-line text-sm leading-relaxed text-subtle-foreground">
				{response}
			</p>
			{respondedAt && (
				<p className="text-xs text-muted-foreground">
					{dateFormatter.format(new Date(respondedAt))}
				</p>
			)}
			<button
				type="button"
				onClick={toggleHistory}
				className="flex w-fit items-center gap-1 text-xs font-medium text-action-strong hover:underline"
			>
				<History className="size-3.5" />
				{open ? "Sembunyikan riwayat tanggapan" : "Lihat riwayat tanggapan"}
			</button>
			{open && history && (
				<ul className="flex flex-col gap-2 border-t border-border pt-3">
					{history.map((step) => (
						<li key={step.createdAt} className="text-sm">
							<p>{step.officialResponse}</p>
							<p className="text-xs text-muted-foreground">
								{dateFormatter.format(new Date(step.createdAt))}
							</p>
						</li>
					))}
				</ul>
			)}
		</Card>
	);
}
