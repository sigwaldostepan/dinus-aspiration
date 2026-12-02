import { SidebarTrigger } from "@dinus-aspiration/ui/components/sidebar";

type CampusMobileHeaderProps = {
	title: string;
	userInitials: string;
};

export function CampusMobileHeader({
	title,
	userInitials,
}: CampusMobileHeaderProps) {
	return (
		<header className="flex h-14 items-center justify-between bg-brand px-4 text-white lg:hidden">
			<div className="flex items-center gap-[9px]">
				<SidebarTrigger className="-ml-1.5 text-white hover:bg-white/10 hover:text-white" />
				<p className="font-heading text-[13px] font-bold">{title}</p>
			</div>
			<div className="grid size-6 place-items-center rounded-full bg-white font-heading text-[8.6px] font-bold text-brand">
				{userInitials}
			</div>
		</header>
	);
}
