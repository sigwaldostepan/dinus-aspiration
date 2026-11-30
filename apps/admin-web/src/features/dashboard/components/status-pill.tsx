const moderationStyles = {
	menunggu: {
		label: "Menunggu Moderasi",
		className: "bg-warning-soft text-warning-strong",
		dot: "bg-warning",
	},
	pemeriksaan: {
		label: "Perlu Pemeriksaan",
		className: "bg-info-soft text-info-strong",
		dot: "bg-info",
	},
} as const;

export type ModerationStatus = keyof typeof moderationStyles;

export function ModerationPill({ status }: { status: ModerationStatus }) {
	const style = moderationStyles[status];
	return (
		<span
			className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.className}`}
		>
			<span className={`size-1 rounded-full ${style.dot}`} />
			{style.label}
		</span>
	);
}
