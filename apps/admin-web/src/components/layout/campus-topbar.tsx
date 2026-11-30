type CampusTopbarProps = {
	title: string;
	userInitials: string;
};

export function CampusTopbar({ title, userInitials }: CampusTopbarProps) {
	return (
		<header className="flex h-[68px] items-center justify-between border-b border-border bg-card px-7">
			<nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
				<span className="text-muted-foreground">Pihak Kampus</span>
				<span className="text-muted-foreground">›</span>
				<span className="font-semibold text-foreground">{title}</span>
			</nav>
			<div className="grid size-[30px] place-items-center rounded-full bg-brand-soft font-heading text-[10.8px] font-bold text-brand">
				{userInitials}
			</div>
		</header>
	);
}
