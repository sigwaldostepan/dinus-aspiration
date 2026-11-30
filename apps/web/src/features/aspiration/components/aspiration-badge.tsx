import { Badge } from "@dinus-aspiration/ui/components/badge";
import type { ReactNode } from "react";

const TONE_CLASS = {
	brand: "bg-brand-soft text-brand",
	success: "bg-success-soft text-success",
	warning: "bg-warning-soft text-warning",
	info: "bg-info-soft text-info",
	destructive: "bg-destructive-soft text-destructive",
	muted: "bg-muted text-subtle-foreground",
} as const;

export type BadgeTone = keyof typeof TONE_CLASS;

export function AspirationBadge({
	tone,
	children,
}: {
	tone: BadgeTone;
	children: ReactNode;
}) {
	return (
		<Badge variant="secondary" className={TONE_CLASS[tone]}>
			{children}
		</Badge>
	);
}
