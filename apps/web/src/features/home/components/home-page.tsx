import { Megaphone } from "lucide-react";
import type { HomeUser } from "../types";
import { CategoryGrid } from "./category-grid";
import { HandlingSteps } from "./handling-steps";
import { HomeHeader } from "./home-header";
import { HomeHero } from "./home-hero";
import { LatestAspirations } from "./latest-aspirations";
import { PopularTopics } from "./popular-topics";

export function HomePage({
	user,
	onLogout,
}: {
	user: HomeUser;
	onLogout: () => Promise<void>;
}) {
	return (
		<div className="min-h-screen bg-background relative">
			<HomeHeader user={user} onLogout={onLogout} />

			<main className="flex flex-col gap-6 px-6 py-6 lg:px-12">
				<HomeHero />
				<CategoryGrid />
				<div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
					<LatestAspirations />
					<PopularTopics />
				</div>
				<HandlingSteps />
			</main>

			<footer className="flex flex-wrap items-center justify-between gap-4 px-6 pt-2 pb-8 text-xs text-muted-foreground lg:px-12">
				<div className="flex items-center gap-2">
					<span className="grid size-6 place-items-center rounded-md bg-brand text-white">
						<Megaphone className="size-3" aria-hidden />
					</span>
					<span>© 2025 Dinus Aspiration · Universitas Dian Nuswantoro</span>
				</div>
			</footer>
		</div>
	);
}
