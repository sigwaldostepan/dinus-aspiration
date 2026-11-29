import { Button } from "@dinus-aspiration/ui/components/button";
import { Link } from "@tanstack/react-router";
import { CircleHelp, Megaphone, Plus } from "lucide-react";
import { submitAspirationPath } from "../paths";
import type { HomeUser } from "../types";

const navItems = [
	{ label: "Beranda", active: true },
	{ label: "Jelajahi Aspirasi" },
	{ label: "Sampaikan Aspirasi" },
	{ label: "Aspirasi Saya" },
	{ label: "Topik Populer" },
];

export function HomeHeader({
	user,
	onLogout,
}: {
	user: HomeUser;
	onLogout: () => Promise<void>;
}) {
	return (
		<header className="sticky top-0 z-50 flex h-17 items-center justify-between gap-4 border-b bg-card px-6 lg:px-12">
			<div className="flex items-center gap-3">
				<span className="grid size-9 place-items-center rounded-lg bg-brand text-white">
					<Megaphone className="size-4" aria-hidden />
				</span>
				<div>
					<p className="font-heading text-sm font-bold leading-tight text-brand">
						Dinus Aspiration
					</p>
					<p className="text-[11px] text-muted-foreground">
						Universitas Dian Nuswantoro
					</p>
				</div>
			</div>

			<nav className="hidden items-center gap-1 xl:flex" aria-label="Utama">
				{navItems.map((item) => (
					<button
						type="button"
						key={item.label}
						aria-current={item.active ? "page" : undefined}
						className={
							item.active
								? "cursor-pointer rounded-md bg-action-soft px-3 py-2 text-sm font-medium text-action-strong"
								: "cursor-pointer rounded-md px-3 py-2 text-sm text-subtle-foreground hover:bg-muted hover:text-foreground"
						}
					>
						{item.label}
					</button>
				))}
			</nav>

			<div className="flex items-center gap-3 text-sm">
				{user ? (
					<>
						<span className="hidden text-muted-foreground sm:inline">
							{user.name}
						</span>
						<Button variant="outline" onClick={onLogout}>
							Keluar
						</Button>
					</>
				) : (
					<Button variant="outline" asChild>
						<Link to="/login">Masuk</Link>
					</Button>
				)}
				<Button size="lg" asChild>
					<Link to={submitAspirationPath(user)}>
						<Plus />
						Sampaikan Aspirasi
					</Link>
				</Button>
			</div>
		</header>
	);
}
