import type { LucideIcon } from "lucide-react";
import { Home, Megaphone, PenLine, Sparkles, Star } from "lucide-react";

export type NavItem = {
	label: string;
	icon: LucideIcon;
	to?:
		| "/"
		| "/aspirations"
		| "/aspirations/new"
		| "/my-aspirations"
		| "/topics";
};

export const navItems: NavItem[] = [
	{ label: "Beranda", icon: Home, to: "/" },
	{ label: "Jelajahi Aspirasi", icon: Sparkles, to: "/aspirations" },
	{ label: "Sampaikan Aspirasi", icon: PenLine, to: "/aspirations/new" },
	{ label: "Aspirasi Saya", icon: Megaphone, to: "/my-aspirations" },
	{ label: "Topik Populer", icon: Star, to: "/topics" },
];
