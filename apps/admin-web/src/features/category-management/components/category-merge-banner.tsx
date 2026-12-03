import { Button } from "@dinus-aspiration/ui/components/button";
import { ArrowRightLeft, TriangleAlert } from "lucide-react";

export function CategoryMergeBanner({ onMerge }: { onMerge: () => void }) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3">
			<div className="flex items-start gap-2.5">
				<div className="grid size-7 shrink-0 place-items-center rounded-md bg-white/70 text-warning">
					<TriangleAlert className="size-3.5" />
				</div>
				<div>
					<p className="text-[11.5px] font-semibold text-warning-strong">
						Kategori dengan aspirasi terkait tidak dapat dihapus
					</p>
					<p className="text-[10px] text-warning-strong/80">
						Gunakan proses penggabungan (reassign) agar aspirasi tetap memiliki
						kategori yang valid.
					</p>
				</div>
			</div>
			<Button
				variant="outline"
				size="sm"
				className="h-8 gap-2 border-warning/30 bg-white px-3 text-warning-strong"
				onClick={onMerge}
			>
				<ArrowRightLeft className="size-3.5" />
				Gabungkan Kategori
			</Button>
		</div>
	);
}
