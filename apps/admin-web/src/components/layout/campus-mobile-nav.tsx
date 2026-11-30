import { SidebarTrigger } from "@dinus-aspiration/ui/components/sidebar";
import { Link, useRouterState } from "@tanstack/react-router";
import {
	ChartColumn,
	FolderOpen,
	Inbox,
	LayoutDashboard,
	User,
} from "lucide-react";

type TabTo = "/" | "/aspirations" | "/categories";

const tabs: { label: string; icon: typeof LayoutDashboard; to?: TabTo }[] = [
	{ label: "Dashboard", icon: LayoutDashboard, to: "/" },
	{ label: "Aspirasi", icon: Inbox, to: "/aspirations" },
	{ label: "Kategori", icon: FolderOpen, to: "/categories" },
	{ label: "Statistik", icon: ChartColumn },
	{ label: "Profil", icon: User },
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
				<SidebarTrigger className="-ml-1.5 text-white hover:bg-white/10 hover:text-white" />
				<p className="font-heading text-[13px] font-bold">{title}</p>
			</div>
			<div className="grid size-6 place-items-center rounded-full bg-white font-heading text-[8.6px] font-bold text-brand">
				{userInitials}
			</div>
		</header>
	);
}

export function CampusMobileTabBar() {
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});

	return (
		<nav
			aria-label="Menu utama"
			className="grid grid-cols-5 border-t border-border bg-card px-4 py-1.5 lg:hidden"
		>
			{tabs.map((tab) => {
				const isActive = tab.to
					? tab.to === "/"
						? pathname === "/"
						: pathname.startsWith(tab.to)
					: false;
				const className = `flex flex-col items-center gap-[3px] text-[7.5px] ${
					isActive
						? "font-semibold text-brand"
						: "font-medium text-muted-foreground"
				}`;
				const content = (
					<>
						<tab.icon className="size-4" />
						{tab.label}
					</>
				);

				return tab.to ? (
					<Link
						key={tab.label}
						to={tab.to}
						aria-current={isActive ? "page" : undefined}
						className={className}
					>
						{content}
					</Link>
				) : (
					<span key={tab.label} aria-disabled className={className}>
						{content}
					</span>
				);
			})}
		</nav>
	);
}
