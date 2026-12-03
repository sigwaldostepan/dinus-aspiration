import { handlingSteps } from "../mock-data";

export function HandlingSteps() {
	return (
		<section
			id="alur-penanganan"
			className="scroll-mt-24 rounded-xl border bg-card p-6"
		>
			<div className="flex flex-wrap items-end justify-between gap-2">
				<h2 className="font-heading text-xl font-bold">
					Bagaimana aspirasi ditindaklanjuti
				</h2>
				<p className="text-xs text-muted-foreground">
					Rata-rata respons pertama 2,4 hari kerja
				</p>
			</div>

			<ol className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
				{handlingSteps.map((step, index) => (
					<li key={step.title} className="rounded-lg bg-background p-4">
						<p className="font-heading text-sm font-bold tabular-nums text-action-strong">
							{String(index + 1).padStart(2, "0")}
						</p>
						<h3 className="mt-3 font-heading text-sm font-semibold">
							{step.title}
						</h3>
						<p className="mt-1 text-xs leading-relaxed text-subtle-foreground">
							{step.description}
						</p>
					</li>
				))}
			</ol>
		</section>
	);
}
