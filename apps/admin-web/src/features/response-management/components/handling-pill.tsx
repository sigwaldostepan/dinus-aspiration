import { handlingDot, handlingLabel, handlingTone } from "../constants";
import type { HandlingStatus } from "../types";

export function HandlingPill({ status }: { status: HandlingStatus | null }) {
	if (!status) {
		return (
			<span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground whitespace-nowrap">
				<span className="size-1 rounded-full bg-muted-foreground" />
				Belum Ditanggapi
			</span>
		);
	}
	return (
		<span
			className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${handlingTone[status]}`}
		>
			<span className={`size-1 rounded-full ${handlingDot[status]}`} />
			{handlingLabel[status]}
		</span>
	);
}
