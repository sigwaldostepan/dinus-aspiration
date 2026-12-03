import type { LucideIcon } from "lucide-react";
import {
	ChartColumn,
	FolderOpen,
	Inbox,
	LayoutDashboard,
	MessageSquare,
	User,
} from "lucide-react";

export type NavItem = {
	label: string;
	icon: LucideIcon;
	to?: "/" | "/aspirations" | "/categories" | "/responses" | "/analytics";
};

export const navItems: NavItem[] = [
	{ label: "Dashboard", icon: LayoutDashboard, to: "/" },
	{ label: "Manajemen Aspirasi", icon: Inbox, to: "/aspirations" },
	{ label: "Manajemen Kategori", icon: FolderOpen, to: "/categories" },
	{
		label: "Tanggapan dan Penanganan",
		icon: MessageSquare,
		to: "/responses",
	},
	{ label: "Statistik dan Analytics", icon: ChartColumn, to: "/analytics" },
	{ label: "Profil", icon: User },
];
