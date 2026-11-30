import { Button } from "@dinus-aspiration/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@dinus-aspiration/ui/components/dropdown-menu";
import { SidebarTrigger } from "@dinus-aspiration/ui/components/sidebar";
import { useRouter } from "@tanstack/react-router";
import { ChevronDown, LogOut } from "lucide-react";
import { type AuthUser, logout } from "#/features/auth";

export function AppTopbar({ user }: { user: AuthUser }) {
	const router = useRouter();

	async function handleLogout() {
		await logout();
		await router.invalidate();
	}

	return (
		<header className="sticky top-0 z-40 flex h-17 items-center justify-between lg:justify-end gap-4 border-b bg-card px-6">
			<SidebarTrigger className="lg:hidden" />

			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button variant="ghost" className="h-auto gap-3 px-2 py-1.5">
						<span className="grid size-9 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">
							{user.name.charAt(0).toUpperCase()}
						</span>
						<span className="text-left">
							<span className="block text-sm font-semibold text-foreground">
								{user.name}
							</span>
							<span className="block text-xs text-muted-foreground">
								{user.role === "admin" ? "Admin" : "Mahasiswa"}
							</span>
						</span>
						<ChevronDown className="size-4 text-muted-foreground" />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-48">
					<DropdownMenuItem onSelect={handleLogout}>
						<LogOut />
						Keluar
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</header>
	);
}
