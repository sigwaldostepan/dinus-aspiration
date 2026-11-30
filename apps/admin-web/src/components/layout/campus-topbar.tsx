import { Button } from "@dinus-aspiration/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@dinus-aspiration/ui/components/dropdown-menu";
import { LogOut } from "lucide-react";

type CampusTopbarProps = {
	title: string;
	userName: string;
	userEmail: string;
	userInitials: string;
	onLogout: () => void;
};

export function CampusTopbar({
	title,
	userName,
	userEmail,
	userInitials,
	onLogout,
}: CampusTopbarProps) {
	return (
		<header className="flex h-[68px] items-center justify-between border-b border-border bg-card px-7">
			<nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
				<span className="text-muted-foreground">Pihak Kampus</span>
				<span className="text-muted-foreground">›</span>
				<span className="font-semibold text-foreground">{title}</span>
			</nav>

			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button variant="ghost" className="h-auto rounded-full p-0">
						<span className="grid size-9 place-items-center rounded-full bg-brand-soft font-heading text-sm font-bold text-brand">
							{userInitials}
						</span>
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-56">
					<DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5">
						<span className="text-sm font-semibold text-foreground">
							{userName}
						</span>
						<span className="text-xs font-normal text-muted-foreground">
							{userEmail}
						</span>
					</DropdownMenuLabel>
					<DropdownMenuSeparator />
					<DropdownMenuItem onSelect={onLogout}>
						<LogOut />
						Keluar
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</header>
	);
}
