import { Card } from "@dinus-aspiration/ui/components/card";
import { buildStatusBuckets, type StatusBucket } from "../status";
import type { DashboardAspiration } from "../types";

function donutGradient(buckets: StatusBucket[], total: number) {
	let cursor = 0;
	const stops = buckets.map((bucket) => {
		const start = (cursor / total) * 100;
		cursor += bucket.count;
		const end = (cursor / total) * 100;
		return `${bucket.color} ${start}% ${end}%`;
	});
	return `conic-gradient(${stops.join(", ")})`;
}

export function StatusCard({ items }: { items: DashboardAspiration[] }) {
	const total = items.length;
	const buckets = buildStatusBuckets(items).filter(
		(bucket) => bucket.count > 0,
	);

	return (
		<Card className="gap-4 border border-border p-5 shadow-card ring-0">
			<div className="flex items-center justify-between gap-3">
				<h2 className="font-heading text-base font-semibold">
					Status Aspirasi Saya
				</h2>
				<span className="text-xs text-muted-foreground">{total} total</span>
			</div>

			{total === 0 ? (
				<div className="flex flex-col items-center gap-2 py-4">
					<div className="grid size-28 place-items-center rounded-full border-[14px] border-muted">
						<div className="text-center">
							<p className="font-heading text-2xl font-bold tabular-nums">0</p>
							<p className="text-[10px] text-muted-foreground">Aspirasi</p>
						</div>
					</div>
					<p className="text-xs text-muted-foreground">
						Belum ada aspirasi untuk ditampilkan.
					</p>
				</div>
			) : (
				<>
					<div className="flex justify-center">
						<div
							className="grid size-28 place-items-center rounded-full"
							style={{ background: donutGradient(buckets, total) }}
							aria-hidden
						>
							<div className="grid size-[68%] place-items-center rounded-full bg-card text-center">
								<div>
									<p className="font-heading text-2xl font-bold tabular-nums">
										{total}
									</p>
									<p className="text-[10px] text-muted-foreground">Aspirasi</p>
								</div>
							</div>
						</div>
					</div>

					<ul className="flex flex-col gap-2">
						{buckets.map((bucket) => (
							<li key={bucket.key} className="flex items-center gap-2 text-xs">
								<span
									className={`size-1.5 shrink-0 rounded-full ${bucket.dotClass}`}
									aria-hidden
								/>
								<span className="flex-1 text-subtle-foreground">
									{bucket.label}
								</span>
								<span className="font-semibold tabular-nums">
									{bucket.count}
								</span>
							</li>
						))}
					</ul>
				</>
			)}
		</Card>
	);
}
