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
		<div className="flex min-h-screen flex-col bg-background lg:flex-row">
			<CampusSidebar
				userName={userName}
				userEmail={userEmail}
				userInitials={initials}
				onLogout={onLogout}
			/>
			<div className="flex min-h-screen min-w-0 flex-1 flex-col">
				<CampusMobileHeader title={title} userInitials={initials} />
				<CampusTopbar title={title} userInitials={initials} />
				<main className="flex-1 px-4 pt-5 pb-6 lg:px-[30px] lg:pt-[22px] lg:pb-7">
					{children}
				</main>
				<CampusMobileTabBar />
			</div>
		</div>
	);
}
