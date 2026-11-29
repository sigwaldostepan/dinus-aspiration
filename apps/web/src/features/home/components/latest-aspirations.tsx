import {
	ArrowRight,
	CalendarDays,
	ChevronUp,
	MessageCircle,
} from "lucide-react";
import { aspirations } from "../mock-data";
import { StatusChip } from "./status-chip";

export function LatestAspirations() {
	return (
		<section className="min-w-0">
			<div className="flex items-end justify-between gap-4">
				<div>
					<h2 className="font-heading text-2xl font-bold">Aspirasi Terbaru</h2>
					<p className="mt-1 text-sm text-subtle-foreground">
						Masukan terbaru dari mahasiswa UDINUS
					</p>
				</div>
				<button
					type="button"
					className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-sm font-medium text-action-strong"
				>
					Lihat semua
					<ArrowRight className="size-4" aria-hidden />
				</button>
			</div>

			<ul className="mt-4 space-y-3">
				{aspirations.map((aspiration) => (
					<li
						key={aspiration.id}
						className="flex gap-4 rounded-xl bg-card p-4 shadow-card"
					>
						<div className="flex w-14 shrink-0 flex-col items-center self-start rounded-lg border bg-background py-2">
							<ChevronUp className="size-4 text-brand" aria-hidden />
							<span className="font-heading text-base font-bold tabular-nums text-brand">
								{aspiration.votes}
							</span>
							<span className="text-[11px] text-muted-foreground">dukung</span>
						</div>

						<div className="min-w-0 flex-1">
							<div className="flex flex-wrap gap-2">
								{aspiration.tags.map((tag) => (
									<StatusChip
										key={tag.label}
										label={tag.label}
										tone={tag.tone}
									/>
								))}
							</div>
							<h3 className="mt-3 font-heading text-base font-semibold">
								{aspiration.title}
							</h3>
							<p className="mt-1 text-sm text-subtle-foreground">
								{aspiration.description}
							</p>
							<div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
								<span>
									{aspiration.author.name} · {aspiration.author.nim}
								</span>
								<span className="inline-flex items-center gap-1">
									<CalendarDays className="size-3.5" aria-hidden />
									{aspiration.date}
								</span>
								<span className="inline-flex items-center gap-1">
									<MessageCircle className="size-3.5" aria-hidden />
									{aspiration.comments} komentar
								</span>
							</div>
						</div>
					</li>
				))}
			</ul>
		</section>
	);
}
