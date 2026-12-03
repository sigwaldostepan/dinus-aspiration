import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import { Eye, Inbox } from "lucide-react";
import type { DashboardData, DashboardStatus } from "../types";
import { StatCard } from "./stat-card";
import { HandlingPill } from "./status-pill";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "Asia/Jakarta",
});

function countStatus(
	statuses: DashboardStatus[],
	label: DashboardStatus["label"],
) {
	return statuses.find((item) => item.label === label)?.count ?? 0;
}

export function DashboardPage({ data }: { data: DashboardData }) {
	const { overview, statuses, recent, topics } = data;
	const total = overview.totalAspirations;
	const percentOf = (value: number) =>
		total > 0
			? `${Math.round((value / total) * 100)}% dari total aspirasi`
			: "Belum ada aspirasi";
	const inProgress = countStatus(statuses, "in_progress");
	const completed = countStatus(statuses, "completed");
	const rejected = countStatus(statuses, "rejected");

	return (
		<div className="flex flex-col gap-4">
			<header className="flex flex-wrap items-center justify-between gap-4">
				<div className="flex flex-col gap-1">
					<h1 className="font-heading text-2xl font-bold text-foreground">
						Dashboard Pengelolaan Aspirasi
					</h1>
					<p className="text-xs text-subtle-foreground">
						Selamat Datang di Dashboard Dinus Aspiration
					</p>
				</div>
				<div className="flex items-center gap-2">
					<Button asChild size="sm" className="h-9 gap-2 px-3">
						<Link to="/aspirations">
							<Inbox className="size-3.25" />
							Kelola Aspirasi
						</Link>
					</Button>
				</div>
			</header>

			<section className="grid grid-cols-5 gap-3" aria-label="Ringkasan">
				<StatCard
					label="Total Aspirasi Masuk"
					value={total}
					delta="Seluruh aspirasi"
					tone="info"
				/>
				<StatCard
					label="Dipublikasikan"
					value={overview.publishedAspirations}
					delta={percentOf(overview.publishedAspirations)}
					tone="success"
				/>
				<StatCard
					label="Sedang Diproses"
					value={inProgress}
					delta="Dalam penanganan"
					tone="warning"
				/>
				<StatCard
					label="Selesai"
					value={completed}
					delta="Telah ditindaklanjuti"
					tone="action"
				/>
				<StatCard
					label="Ditolak"
					value={rejected}
					delta={percentOf(rejected)}
					tone="danger"
				/>
			</section>

			<div className="grid grid-cols-[1fr_344px] gap-3">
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
					{recent.length === 0 ? (
						<p className="py-6 text-center text-xs text-muted-foreground">
							Belum ada aspirasi.
						</p>
					) : (
						<ul className="divide-y divide-border">
							{recent.map((item) => (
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

				<div className="flex flex-col gap-3">
					<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
						<div className="flex items-center justify-between pb-2.5">
							<h2 className="font-heading text-[12.5px] font-bold text-foreground">
								Top 10 Topik
							</h2>
							<span className="rounded-md bg-muted px-2 py-0.5 text-[8.5px] font-semibold text-foreground">
								Mingguan
							</span>
						</div>
						{topics.length === 0 ? (
							<p className="py-4 text-center text-xs text-muted-foreground">
								Belum ada topik.
							</p>
						) : (
							<ol className="flex flex-col gap-2">
								{topics.map((topic, index) => (
									<li
										key={topic.id}
										className="flex items-center justify-between text-[10.5px]"
									>
										<span className="flex items-center gap-2 text-foreground">
											<span className="font-semibold text-action-strong">
												{String(index + 1).padStart(2, "0")}
											</span>
											{topic.label}
										</span>
										<span className="font-semibold tabular-nums text-subtle-foreground">
											{topic.aspirationCount}
										</span>
									</li>
								))}
							</ol>
						)}
						<Button
							asChild
							variant="outline"
							size="sm"
							className="mt-3 h-8 w-full text-[10px]"
						>
							<Link to="/analytics">Buka Statistik & Analytics ↗</Link>
						</Button>
					</Card>
				</div>
			</div>
		</div>
	);
}
