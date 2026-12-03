import { Button } from "@dinus-aspiration/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@dinus-aspiration/ui/components/dropdown-menu";
import { SidebarTrigger } from "@dinus-aspiration/ui/components/sidebar";
import { useRouter } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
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
					<Button variant="ghost" className="h-auto rounded-full p-0">
						<span className="grid size-9 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">
							{user.name.charAt(0).toUpperCase()}
						</span>
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-56">
					<DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5">
						<span className="text-sm font-semibold text-foreground">
							{user.name}
						</span>
						<span className="text-xs font-normal text-muted-foreground">
							{user.email}
						</span>
					</DropdownMenuLabel>
					<DropdownMenuSeparator />
					<DropdownMenuItem onSelect={handleLogout}>
						<LogOut />
						Keluar
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</header>
	);
}
