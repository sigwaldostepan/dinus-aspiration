import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import { Eye } from "lucide-react";
import { dateFormatter } from "../constants";
import type { DashboardRecent } from "../types";
import { HandlingPill } from "./status-pill";

export function DashboardRecentCard({ items }: { items: DashboardRecent[] }) {
	return (
		<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
			<div className="flex items-center justify-between pb-2.5">
				<div>
					<h2 className="font-heading text-[13.5px] font-bold text-foreground">
						Aspirasi Masuk Terbaru
					</h2>
					<p className="text-[9.5px] text-muted-foreground">
						5 pengajuan terakhir dari mahasiswa
					</p>
				</div>
				<Link
					to="/aspirations"
					className="text-[10.5px] font-semibold text-action-strong"
				>
					Lihat semua →
				</Link>
			</div>
			{items.length === 0 ? (
				<p className="py-6 text-center text-xs text-muted-foreground">
					Belum ada aspirasi.
				</p>
			) : (
				<ul className="divide-y divide-border">
					{items.map((item) => (
						<li
							key={item.id}
							className="flex items-center justify-between gap-3 py-2.5"
						>
							<div className="flex min-w-0 flex-col gap-1">
								<p className="truncate font-heading text-[11.5px] font-semibold text-foreground">
									{item.title}
								</p>
								<div className="flex items-center gap-2">
									<span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
										{item.category.name}
									</span>
									<span className="text-[9px] text-muted-foreground">
										{dateFormatter.format(new Date(item.createdAt))} ·{" "}
										{item.isAnonymous
											? "Anonim"
											: (item.authorName ?? "Anonim")}
									</span>
								</div>
							</div>
							<div className="flex shrink-0 items-center gap-2">
								<HandlingPill status={item.handlingStatus} />
								<Button
									asChild
									variant="outline"
									size="sm"
									className="h-7 gap-1 px-2.5 text-[10px]"
								>
									<Link
										to="/aspirations/$aspirationId"
										params={{ aspirationId: item.id }}
									>
										<Eye className="size-2.75" />
										Tinjau
									</Link>
								</Button>
							</div>
						</li>
					))}
				</ul>
			)}
		</Card>
	);
}
