import {
	ChartColumn,
	FolderOpen,
	Inbox,
	LayoutDashboard,
	LogOut,
	Megaphone,
	MessageSquare,
	User,
} from "lucide-react";
import type { ReactNode } from "react";

type NavItem = {
	label: string;
	icon: ReactNode;
	active?: boolean;
};

const navItems: NavItem[] = [
	{
		label: "Dashboard",
		icon: <LayoutDashboard className="size-4" />,
		active: true,
	},
	{ label: "Manajemen Aspirasi", icon: <Inbox className="size-4" /> },
	{ label: "Manajemen Kategori", icon: <FolderOpen className="size-4" /> },
	{
		label: "Tanggapan dan Penanganan",
		icon: <MessageSquare className="size-4" />,
	},
	{
		label: "Statistik dan Analytics",
		icon: <ChartColumn className="size-4" />,
	},
	{ label: "Profil", icon: <User className="size-4" /> },
];

type CampusSidebarProps = {
	userName: string;
	userEmail: string;
	userInitials: string;
	onLogout: () => void;
};

export function CampusSidebar({
	userName,
	userEmail,
	userInitials,
	onLogout,
}: CampusSidebarProps) {
	return (
		<aside className="hidden w-[264px] shrink-0 flex-col gap-1 bg-brand px-4 pt-6 pb-5 text-white lg:flex">
			<div className="flex items-center gap-3 px-1.5 pb-[18px]">
				<div className="grid size-[34px] place-items-center rounded-[10px] bg-action">
					<Megaphone className="size-4" />
				</div>
				<div>
					<p className="font-heading text-sm font-bold">Dinus Aspiration</p>
					<p className="text-[9.5px] text-brand-soft">Pihak Kampus</p>
				</div>
			</div>

			<p className="px-1.5 text-[9px] font-bold tracking-widest text-brand-soft/60">
				MENU UTAMA
			</p>

			<nav className="mt-1.5 flex flex-col gap-1" aria-label="Menu utama">
				{navItems.map((item) => (
					<span
						key={item.label}
						aria-current={item.active ? "page" : undefined}
						aria-disabled={item.active ? undefined : true}
						className={
							item.active
								? "flex items-center gap-2.5 rounded-[9px] bg-white/15 px-3 py-2.5 text-xs font-semibold text-white"
								: "flex items-center gap-2.5 rounded-[9px] px-3 py-2.5 text-xs font-medium text-brand-soft/80"
						}
					>
						<span className={item.active ? "text-action" : "text-brand-soft"}>
							{item.icon}
						</span>
						{item.label}
					</span>
				))}
			</nav>

			<div className="mt-auto flex items-center gap-2.5 rounded-[10px] bg-white/8 p-2.5">
				<div className="grid size-7.5 place-items-center rounded-full bg-white font-heading text-[10.8px] font-bold text-brand">
					{userInitials}
				</div>
				<div className="min-w-0 flex-1">
					<p className="truncate text-xs font-semibold">{userName}</p>
					<p className="truncate text-[9.5px] text-brand-soft">{userEmail}</p>
				</div>
				<button
					type="button"
					onClick={onLogout}
					aria-label="Keluar"
					className="text-brand-soft hover:text-white"
				>
					<LogOut className="size-[15px]" />
				</button>
			</div>
		</aside>
	);
}
