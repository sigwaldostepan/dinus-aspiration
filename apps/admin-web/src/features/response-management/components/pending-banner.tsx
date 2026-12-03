import { ChevronRight, Clock } from "lucide-react";

export function PendingBanner({
	pending,
	oldestDays,
	onShowUnanswered,
}: {
	pending: number;
	oldestDays: number | null;
	onShowUnanswered: () => void;
}) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-warning-soft px-4 py-3">
			<div className="flex items-center gap-3">
				<span className="grid size-7 place-items-center rounded-lg bg-card text-warning">
					<Clock className="size-3.5" />
				</span>
				<div>
					<p className="text-[11px] font-bold text-warning-strong">
						{pending} aspirasi menunggu tanggapan resmi
					</p>
					<p className="text-[9px] text-warning-strong/80">
						{oldestDays !== null
							? `Aspirasi tertua menunggu ${oldestDays} hari`
							: "Belum ada aspirasi tertunda"}{" "}
						· target respons pertama 3 hari kerja
					</p>
				</div>
			</div>
			<button
				type="button"
				onClick={onShowUnanswered}
				className="flex items-center gap-1.5 text-[10px] font-semibold text-warning-strong"
			>
				Tampilkan yang belum ditanggapi
				<ChevronRight className="size-3" />
			</button>
		</div>
	);
}
