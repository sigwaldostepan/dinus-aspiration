import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import {
	Calendar,
	Check,
	ChevronDown,
	Eye,
	Inbox,
	MessageSquare,
	RefreshCw,
	X,
} from "lucide-react";
import {
	handlingProgress,
	incomingAspirations,
	moderationQueue,
	recentActivities,
	stats,
	topTopics,
} from "../mock-data";
import { StatCard } from "./stat-card";
import { ModerationPill } from "./status-pill";

const progressStyles = {
	warning: { box: "bg-warning-soft", text: "text-warning" },
	success: { box: "bg-success-soft", text: "text-success" },
	info: { box: "bg-info-soft", text: "text-info" },
	muted: { box: "bg-muted", text: "text-subtle-foreground" },
} as const;

const activityIcons = {
	approve: { Icon: Check, className: "bg-success-soft text-success" },
	reject: { Icon: X, className: "bg-destructive-soft text-destructive" },
	respond: { Icon: MessageSquare, className: "bg-brand-soft text-brand" },
	update: { Icon: RefreshCw, className: "bg-warning-soft text-warning" },
} as const;

export function DashboardPage() {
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
					<Button
						variant="outline"
						size="sm"
						className="h-9 gap-2 bg-card px-3"
					>
						<Calendar className="size-3.5" />
						Februari 2025
						<ChevronDown className="size-3 text-muted-foreground" />
					</Button>
					<Button
						variant="outline"
						size="sm"
						className="h-9 gap-2 bg-card px-3"
					>
						<RefreshCw className="size-3.25" />
						Perbarui Data
					</Button>
					<Button asChild size="sm" className="h-9 gap-2 px-3">
						<Link to="/aspirations">
							<Inbox className="size-3.25" />
							Kelola Aspirasi
						</Link>
					</Button>
				</div>
			</header>

			<section className="grid grid-cols-6 gap-3" aria-label="Ringkasan">
				{stats.map((stat) => (
					<StatCard key={stat.label} {...stat} />
				))}
			</section>

			<div className="grid grid-cols-[1fr_344px] gap-3">
				<div className="flex flex-col gap-3">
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
						<ul className="divide-y divide-border">
							{incomingAspirations.map((item) => (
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
												{item.category}
											</span>
											<span className="text-[9px] text-muted-foreground">
												{item.date} · {item.author}
											</span>
										</div>
									</div>
									<div className="flex shrink-0 items-center gap-2">
										<ModerationPill status={item.status} />
										<Button
											variant="outline"
											size="sm"
											className="h-7 gap-1 px-2.5 text-[10px]"
										>
											<Eye className="size-2.75" />
											Tinjau
										</Button>
									</div>
								</li>
							))}
						</ul>
					</Card>

					<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
						<div className="flex items-center justify-between pb-3">
							<h2 className="font-heading text-[13.5px] font-bold text-foreground">
								Progres Penanganan
							</h2>
							<span className="text-[9px] text-muted-foreground">
								Data per 16 Feb 2025
							</span>
						</div>
						<div className="grid grid-cols-4 gap-2.5">
							{handlingProgress.map((item) => {
								const style = progressStyles[item.tone];
								return (
									<div
										key={item.label}
										className={`flex flex-col gap-0.5 rounded-[9px] p-2.5 ${style.box}`}
									>
										<p
											className={`font-heading text-[17px] font-bold ${style.text}`}
										>
											{item.value}
										</p>
										<p className="text-[8.5px] text-subtle-foreground">
											{item.label}
										</p>
									</div>
								);
							})}
						</div>
					</Card>
				</div>

				<div className="flex flex-col gap-3">
					<div className="flex flex-col gap-2 rounded-xl bg-brand p-4.5 text-white shadow-card">
						<div className="flex items-center justify-between">
							<p className="text-[11.5px] font-semibold text-brand-soft">
								Antrean Moderasi
							</p>
							<span className="rounded-full bg-white/12 px-2 py-0.5 text-[8.5px] font-semibold text-action-soft">
								Perlu tindakan
							</span>
						</div>
						<div className="flex items-end gap-2">
							<p className="font-heading text-[32px] font-extrabold">
								{moderationQueue.count}
							</p>
							<p className="pb-1 text-[10px] text-brand-soft">
								aspirasi menunggu tinjauan
							</p>
						</div>
						<div className="flex items-center gap-2">
							<Button
								asChild
								size="sm"
								className="h-8 gap-2 bg-action-strong px-3 text-[10.5px] hover:bg-action-strong/90"
							>
								<Link
									to="/aspirations"
									search={{ moderation: "pending_moderation" }}
								>
									→ Tinjau Sekarang
								</Link>
							</Button>
							<span className="text-[9px] text-brand-soft">
								{moderationQueue.needsReview} perlu pemeriksaan
							</span>
						</div>
					</div>

					<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
						<div className="flex items-center justify-between pb-2.5">
							<h2 className="font-heading text-[12.5px] font-bold text-foreground">
								Top 10 Topics
							</h2>
							<span className="rounded-md bg-muted px-2 py-0.5 text-[8.5px] font-semibold text-foreground">
								Mingguan
							</span>
						</div>
						<ol className="flex flex-col gap-2">
							{topTopics.map((topic, index) => (
								<li
									key={topic.name}
									className="flex items-center justify-between text-[10.5px]"
								>
									<span className="flex items-center gap-2 text-foreground">
										<span className="font-semibold text-action-strong">
											{String(index + 1).padStart(2, "0")}
										</span>
										{topic.name}
									</span>
									<span className="font-semibold tabular-nums text-subtle-foreground">
										{topic.count}
									</span>
								</li>
							))}
						</ol>
						<Button
							variant="outline"
							size="sm"
							className="mt-3 h-8 w-full text-[10px]"
						>
							Buka Statistik & Analytics ↗
						</Button>
					</Card>

					<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
						<h2 className="pb-2.5 font-heading text-[12.5px] font-bold text-foreground">
							Aktivitas Terbaru
						</h2>
						<ul className="flex flex-col gap-2.5">
							{recentActivities.map((activity) => {
								const { Icon, className } = activityIcons[activity.kind];
								return (
									<li key={activity.text} className="flex items-start gap-2">
										<div
											className={`grid size-5.5 shrink-0 place-items-center rounded-md ${className}`}
										>
											<Icon className="size-2.75" />
										</div>
										<div className="flex flex-col gap-0.5">
											<p className="text-[9.5px] text-subtle-foreground">
												{activity.text}
											</p>
											<p className="text-[8.5px] text-muted-foreground">
												{activity.time}
											</p>
										</div>
									</li>
								);
							})}
						</ul>
					</Card>
				</div>
			</div>
		</div>
	);
}
