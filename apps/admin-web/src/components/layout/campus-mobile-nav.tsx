import {
	ChartColumn,
	FolderOpen,
	Inbox,
	LayoutDashboard,
	Menu,
	User,
} from "lucide-react";

const tabs = [
	{ label: "Dashboard", icon: LayoutDashboard, active: true },
	{ label: "Aspirasi", icon: Inbox, active: false },
	{ label: "Kategori", icon: FolderOpen, active: false },
	{ label: "Statistik", icon: ChartColumn, active: false },
	{ label: "Profil", icon: User, active: false },
];

type CampusMobileHeaderProps = {
	title: string;
	userInitials: string;
};

export function CampusMobileHeader({
	title,
	userInitials,
}: CampusMobileHeaderProps) {
	return (
		<header className="flex h-14 items-center justify-between bg-brand px-4 text-white lg:hidden">
			<div className="flex items-center gap-[9px]">
				<Menu className="size-4" aria-hidden />
				<p className="font-heading text-[13px] font-bold">{title}</p>
			</div>
			<div className="grid size-6 place-items-center rounded-full bg-white font-heading text-[8.6px] font-bold text-brand">
				{userInitials}
			</div>
		</header>
	);
}

export function CampusMobileTabBar() {
	return (
		<nav
			aria-label="Menu utama"
			className="grid grid-cols-5 border-t border-border bg-card px-4 py-1.5 lg:hidden"
		>
			{tabs.map((tab) => (
				<span
					key={tab.label}
					aria-current={tab.active ? "page" : undefined}
					aria-disabled={tab.active ? undefined : true}
					className={`flex flex-col items-center gap-[3px] text-[7.5px] ${
						tab.active
							? "font-semibold text-brand"
							: "font-medium text-muted-foreground"
					}`}
				>
					<tab.icon className="size-4" />
					{tab.label}
				</span>
			))}
		</nav>
	);
}
