import type { LucideIcon } from "lucide-react";
import { Home, Megaphone, PenLine, Sparkles, Star } from "lucide-react";

export type NavItem = {
	label: string;
	icon: LucideIcon;
	to?: "/" | "/aspirations/new" | "/aspirations/mine";
};

export const navItems: NavItem[] = [
	{ label: "Beranda", icon: Home, to: "/" },
	{ label: "Jelajahi Aspirasi", icon: Sparkles },
	{ label: "Sampaikan Aspirasi", icon: PenLine, to: "/aspirations/new" },
	{ label: "Aspirasi Saya", icon: Megaphone, to: "/aspirations/mine" },
	{ label: "Topik Populer", icon: Star },
];
