import { Card } from "@dinus-aspiration/ui/components/card";
import { AlarmClock, MessageSquare, RefreshCw } from "lucide-react";
import { formatDate } from "#/lib/format";
import { handlingLabel } from "../constants";
import type { ResponseActivity, ResponseSummary } from "../types";

export function ResponseSidebar({
	summary,
	activity,
}: {
	summary: ResponseSummary | null;
	activity: ResponseActivity[];
}) {
	const pending = summary?.pendingCount ?? 0;
	const publishedCount = summary?.publishedCount ?? 0;

	return (
		<aside className="flex flex-col gap-4">
			<Card className="gap-3 border border-border p-4 shadow-card ring-0">
				<h2 className="font-heading text-sm font-bold text-foreground">
					Ringkasan Penanganan
				</h2>
				<SummaryRow
					label="Belum Ditanggapi"
					value={pending}
					total={publishedCount}
					tone="bg-muted-foreground"
				/>
				<SummaryRow
					label="Dalam Peninjauan"
					value={summary?.statusCounts.under_review ?? 0}
					total={publishedCount}
					tone="bg-info"
				/>
				<SummaryRow
					label="Sedang Diproses"
					value={summary?.statusCounts.in_progress ?? 0}
					total={publishedCount}
					tone="bg-warning"
				/>
				<SummaryRow
					label="Selesai"
					value={summary?.statusCounts.completed ?? 0}
					total={publishedCount}
					tone="bg-success"
				/>
				<div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-[10px]">
					<span className="text-muted-foreground">
						Rata-rata waktu tanggapan
					</span>
					<span className="font-bold text-brand">
						{summary?.averageResponseDays != null
							? `${summary.averageResponseDays.toLocaleString("id-ID")} hari`
							: "—"}
					</span>
				</div>
			</Card>

			<Card className="gap-3 border border-border p-4 shadow-card ring-0">
				<div className="flex items-center gap-2">
					<span className="grid size-6 place-items-center rounded-md bg-brand-soft text-brand">
						<AlarmClock className="size-3.5" />
					</span>
					<h2 className="font-heading text-sm font-bold text-foreground">
						Pengingat SLA
					</h2>
				</div>
				<ul className="flex flex-col gap-2 text-[10px] text-muted-foreground">
					<li className="flex items-center gap-2">
						<span className="size-1.5 rounded-full bg-warning" />
						Respons pertama maksimal 3 hari kerja
					</li>
					<li className="flex items-center gap-2">
						<span className="size-1.5 rounded-full bg-info" />
						Pembaruan status tiap 5 hari kerja
					</li>
					<li className="flex items-center gap-2">
						<span className="size-1.5 rounded-full bg-success" />
						Aspirasi selesai perlu bukti penanganan
					</li>
				</ul>
			</Card>

			<Card className="gap-3 border border-border p-4 shadow-card ring-0">
				<h2 className="font-heading text-sm font-bold text-foreground">
					Aktivitas Terakhir
				</h2>
				{activity.length === 0 ? (
					<p className="text-[10px] text-muted-foreground">
						Belum ada aktivitas.
					</p>
				) : (
					<ul className="flex flex-col gap-3">
						{activity.map((entry) => (
							<li key={entry.id} className="flex gap-2.5">
								<span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-muted text-brand">
									{entry.officialResponse ? (
										<MessageSquare className="size-2.5" />
									) : (
										<RefreshCw className="size-2.5" />
									)}
								</span>
								<div className="min-w-0 text-[10px]">
									<p className="text-foreground">
										{entry.officialResponse
											? `Tanggapan dikirim untuk “${entry.aspirationTitle}”`
											: entry.handlingStatus
												? `Status diubah menjadi ${handlingLabel[entry.handlingStatus]}`
												: `Diperbarui: “${entry.aspirationTitle}”`}
									</p>
									<p className="text-muted-foreground">
										{formatDate(entry.createdAt)}
										{entry.actorName ? ` · ${entry.actorName}` : ""}
									</p>
								</div>
							</li>
						))}
					</ul>
				)}
			</Card>
		</aside>
	);
}

function SummaryRow({
	label,
	value,
	total,
	tone,
}: {
	label: string;
	value: number;
	total: number;
	tone: string;
}) {
	const percent = total > 0 ? Math.round((value / total) * 100) : 0;
	return (
		<div className="flex flex-col gap-1.5">
			<div className="flex items-center justify-between text-[10px]">
				<span className="text-muted-foreground">{label}</span>
				<span className="font-semibold text-foreground">{value} aspirasi</span>
			</div>
			<div className="h-1.5 overflow-hidden rounded-full bg-muted">
				<div
					className={`h-full rounded-full ${tone}`}
					style={{ width: `${percent}%` }}
				/>
			</div>
		</div>
	);
}
