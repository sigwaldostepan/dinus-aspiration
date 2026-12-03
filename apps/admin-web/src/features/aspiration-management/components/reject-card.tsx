import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Ban, Shield } from "lucide-react";
import type { AspirationDetail } from "../types";

export function RejectCard({
	aspiration,
	cardClass,
	onReject,
}: {
	aspiration: AspirationDetail;
	cardClass: string;
	onReject: () => void;
}) {
	const isRejected = aspiration.handlingStatus === "rejected";
	return (
		<Card className={cardClass}>
			<div className="flex flex-col gap-3 p-[18px]">
				<div className="flex items-center justify-between gap-2">
					<div className="flex items-center gap-2">
						<span className="grid size-6 place-items-center rounded-md bg-destructive-soft text-destructive">
							<Shield className="size-3.5" />
						</span>
						<h3 className="font-heading text-[13px] font-bold text-foreground">
							Penolakan
						</h3>
					</div>
				</div>
				{isRejected && aspiration.rejectionReason && (
					<p className="rounded-lg bg-destructive-soft px-3 py-2 text-[11px] text-destructive-strong">
						Alasan penolakan: {aspiration.rejectionReason}
					</p>
				)}
				<Button
					className="h-9 w-full gap-2 rounded-[10px] bg-destructive-soft text-sm text-destructive hover:bg-destructive-soft/80"
					disabled={isRejected}
					onClick={onReject}
				>
					<Ban className="size-3.5" />
					{isRejected ? "Sudah Ditolak" : "Tolak Aspirasi"}
				</Button>
				<p className="text-[10px] leading-relaxed text-muted-foreground">
					Penolakan memerlukan alasan yang akan ditampilkan kepada pemilik
					aspirasi. Status dapat diubah kembali di bagian Penanganan.
				</p>
			</div>
		</Card>
	);
}
