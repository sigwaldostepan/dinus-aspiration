import { Link } from "@tanstack/react-router";
import { Compass, PenLine } from "lucide-react";
import { followUpProgress, weeklyStats } from "../mock-data";
import { exploreAspirationPath, submitAspirationPath } from "../paths";
import type { HomeUser } from "../types";

export function HomeHero({ user }: { user: HomeUser }) {
	return (
		<section className="relative isolate overflow-hidden rounded-xl bg-gradient-to-br from-[#1e4f8a] via-[#1d4a7e] to-[#0f2c52] p-8 text-white lg:p-10">
			<div
				aria-hidden
				className="pointer-events-none absolute -bottom-40 left-1/2 -z-10 size-[520px] -translate-x-1/4 rounded-full bg-action/20"
			/>
			<div
				aria-hidden
				className="pointer-events-none absolute -top-24 left-1/2 -z-10 size-[420px] rounded-full border border-white/10"
			/>
			<div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-center">
				<div>
					<p className="inline-flex rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-action-soft uppercase">
						Kanal resmi · Universitas Dian Nuswantoro
					</p>
					<h1 className="mt-5 max-w-xl font-heading text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl">
						Sampaikan aspirasimu, wujudkan kampus yang lebih baik.
					</h1>
					<p className="mt-4 max-w-lg text-base leading-relaxed text-white/80">
						Satu kanal resmi untuk masukan seputar akademik, fasilitas, dan
						layanan kampus. Setiap aspirasi dimoderasi dan ditindaklanjuti
						secara transparan.
					</p>

					<div className="mt-7 flex flex-wrap gap-3">
						<Link
							to={submitAspirationPath(user)}
							className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-action px-5 text-sm font-semibold text-white shadow-lg shadow-action/30 hover:bg-action/90"
						>
							<PenLine className="size-4" aria-hidden />
							Sampaikan Aspirasi
						</Link>
						<Link
							to={exploreAspirationPath}
							className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 text-sm font-medium text-white hover:bg-white/10"
						>
							<Compass className="size-4" aria-hidden />
							Jelajahi Aspirasi
						</Link>
					</div>
				</div>

				<aside className="rounded-xl bg-card p-5 text-foreground shadow-card">
					<h2 className="font-heading text-base font-semibold">
						Ringkasan Mingguan
					</h2>

					<ul className="mt-4 space-y-3">
						{weeklyStats.map((stat) => {
							const Icon = stat.icon;
							return (
								<li
									key={stat.label}
									className="flex items-center gap-3 text-sm"
								>
									<span className="grid size-8 place-items-center rounded-md bg-brand-soft text-brand">
										<Icon className="size-4" aria-hidden />
									</span>
									<span className="flex-1 text-subtle-foreground">
										{stat.label}
									</span>
									<span className="font-heading text-lg font-bold tabular-nums">
										{stat.value}
									</span>
								</li>
							);
						})}
					</ul>

					<div className="mt-5 border-t pt-4">
						<div className="flex items-center justify-between text-xs">
							<span className="text-muted-foreground">
								Tingkat tindak lanjut
							</span>
							<span className="font-semibold text-action-strong tabular-nums">
								{followUpProgress}%
							</span>
						</div>
						<div className="mt-2 h-1.5 rounded-full bg-muted">
							<div
								className="h-full rounded-full bg-action"
								style={{ width: `${followUpProgress}%` }}
							/>
						</div>
					</div>
				</aside>
			</div>
		</section>
	);
}
