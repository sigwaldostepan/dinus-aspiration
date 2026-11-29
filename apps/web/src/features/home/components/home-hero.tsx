import { Search } from "lucide-react";
import { followUpProgress, keywords, weeklyStats } from "../mock-data";

export function HomeHero() {
	return (
		<section className="rounded-xl bg-brand p-8 text-white lg:p-10">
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

					<search className="mt-7 flex max-w-xl items-center gap-2 rounded-xl bg-card p-1.5 pl-4">
						<Search
							className="size-4 shrink-0 text-muted-foreground"
							aria-hidden
						/>
						<input
							type="search"
							placeholder="Cari aspirasi, topik, atau kata kunci..."
							aria-label="Cari aspirasi"
							className="h-10 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
						/>
						<button
							type="button"
							className="h-9 cursor-pointer rounded-lg bg-action-strong px-5 text-sm font-medium text-white hover:bg-action-strong/90"
						>
							Cari
						</button>
					</search>

					<div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-white/70">
						<span>Populer:</span>
						{keywords.map((keyword) => (
							<span
								key={keyword}
								className="rounded-full bg-white/10 px-3 py-1 text-xs text-white"
							>
								{keyword}
							</span>
						))}
					</div>
				</div>

				<aside className="rounded-xl bg-card p-5 text-foreground shadow-card">
					<h2 className="font-heading text-base font-semibold">
						Ringkasan Minggu Ini
					</h2>
					<p className="text-xs text-muted-foreground">10–16 Februari 2025</p>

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
