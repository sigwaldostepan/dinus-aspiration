import {
	SidebarInset,
	SidebarProvider,
} from "@dinus-aspiration/ui/components/sidebar";
import type { ReactNode } from "react";
import type { AuthUser } from "#/features/auth";
import { AppSidebar } from "./app-sidebar";
import { AppTopbar } from "./app-topbar";

export function AppLayout({
	user,
	children,
}: {
	user: AuthUser;
	children: ReactNode;
}) {
	return (
		<SidebarProvider>
			<AppSidebar />
			<SidebarInset className="bg-background">
				<AppTopbar user={user} />
				{children}
			</SidebarInset>
		</SidebarProvider>
	);
}
