import type { ReactNode } from "react";
import type { StatusTone } from "../status";

const TONE_CLASS: Record<StatusTone, string> = {
	brand: "bg-brand-soft text-brand",
	success: "bg-success-soft text-success-strong",
	warning: "bg-warning-soft text-warning-strong",
	info: "bg-info-soft text-info-strong",
	destructive: "bg-destructive-soft text-destructive-strong",
	muted: "bg-muted text-subtle-foreground",
	action: "bg-action-soft text-action-strong",
};

const DOT_CLASS: Record<StatusTone, string> = {
	brand: "bg-brand",
	success: "bg-success",
	warning: "bg-warning",
	info: "bg-info",
	destructive: "bg-destructive",
	muted: "bg-muted-foreground",
	action: "bg-action",
};

export function StatusPill({
	tone,
	children,
}: {
	tone: StatusTone;
	children: ReactNode;
}) {
	return (
		<span
			className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${TONE_CLASS[tone]}`}
		>
			<span className={`size-1 rounded-full ${DOT_CLASS[tone]}`} />
			{children}
		</span>
	);
}
