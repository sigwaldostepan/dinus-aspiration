import {
	SidebarInset,
	SidebarProvider,
} from "@dinus-aspiration/ui/components/sidebar";
import type { ReactNode } from "react";
import { CampusMobileHeader, CampusMobileTabBar } from "./campus-mobile-nav";
import { CampusSidebar } from "./campus-sidebar";
import { CampusTopbar } from "./campus-topbar";

type CampusShellProps = {
	title: string;
	userName: string;
	userEmail: string;
	onLogout: () => void;
	children: ReactNode;
};

export function CampusShell({
	title,
	userName,
	userEmail,
	onLogout,
	children,
}: CampusShellProps) {
	const initials = userName
		.split(" ")
		.map((part) => part[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();

	return (
		<SidebarProvider>
			<CampusSidebar />
			<SidebarInset>
				<CampusMobileHeader title={title} userInitials={initials} />
				<CampusTopbar
					title={title}
					userName={userName}
					userEmail={userEmail}
					userInitials={initials}
					onLogout={onLogout}
				/>
				<main className="flex-1 px-4 pt-5 pb-6 lg:px-[30px] lg:pt-[22px] lg:pb-7">
					{children}
				</main>
				<CampusMobileTabBar />
			</SidebarInset>
		</SidebarProvider>
	);
}
