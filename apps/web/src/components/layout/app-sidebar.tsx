import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@dinus-aspiration/ui/components/sidebar";
import { Link, useMatchRoute } from "@tanstack/react-router";
import { Megaphone } from "lucide-react";
import { navItems } from "./nav-items";

export function AppSidebar() {
	const matchRoute = useMatchRoute();

	return (
		<Sidebar collapsible="offcanvas">
			<SidebarHeader className="h-17 flex-row items-center gap-3 border-b border-sidebar-border px-5 py-0">
				<span className="grid size-9 place-items-center rounded-lg bg-action text-white">
					<Megaphone className="size-4" aria-hidden />
				</span>
				<div>
					<p className="font-heading text-sm font-bold leading-tight text-white">
						Dinus Aspiration
					</p>
					<p className="text-[11px] text-sidebar-foreground/70">
						Universitas Dian Nuswantoro
					</p>
				</div>
			</SidebarHeader>

			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupContent>
						<SidebarMenu>
							{navItems.map((item) => {
								const isActive = item.to
									? Boolean(matchRoute({ to: item.to }))
									: false;
								return (
									<SidebarMenuItem key={item.label}>
										{item.to ? (
											<SidebarMenuButton
												asChild
												isActive={isActive}
												data-active={isActive || undefined}
												className="data-active:bg-white/15"
											>
												<Link to={item.to}>
													<item.icon />
													<span>{item.label}</span>
												</Link>
											</SidebarMenuButton>
										) : (
											<SidebarMenuButton disabled aria-disabled="true">
												<item.icon />
												<span>{item.label}</span>
											</SidebarMenuButton>
										)}
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	);
}
