import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dinus-aspiration/ui/components/select";
import { Link, useRouter } from "@tanstack/react-router";
import {
	ArrowRight,
	Ban,
	CalendarDays,
	CircleCheck,
	Clock,
	Eye,
	Inbox,
	type LucideIcon,
	MessageSquare,
	RefreshCw,
	Sun,
} from "lucide-react";
import type {
	DashboardActivity,
	DashboardData,
	DashboardStatus,
} from "../types";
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

const monthFormatter = new Intl.DateTimeFormat("id-ID", {
	month: "long",
	year: "numeric",
	timeZone: "UTC",
});

const relativeFormatter = new Intl.RelativeTimeFormat("id-ID", {
	numeric: "auto",
});

const statusLabels: Record<DashboardStatus["label"], string> = {
	accepted: "Diterima",
	under_review: "Dalam Peninjauan",
	in_progress: "Sedang Diproses",
	completed: "Selesai",
	rejected: "Ditolak",
};

const activityIcons: Record<
	DashboardStatus["label"] | "response",
	{ icon: LucideIcon; className: string }
> = {
	accepted: { icon: Inbox, className: "bg-brand-soft text-brand" },
	under_review: { icon: Clock, className: "bg-brand-soft text-brand" },
	in_progress: { icon: Sun, className: "bg-warning-soft text-warning-strong" },
	completed: {
		icon: CircleCheck,
		className: "bg-success-soft text-success-strong",
	},
	rejected: {
		icon: Ban,
		className: "bg-destructive-soft text-destructive-strong",
	},
	response: {
		icon: MessageSquare,
		className: "bg-action-soft text-action-strong",
	},
};

const progressItems = [
	{
		label: "Sedang Diproses",
		status: "in_progress",
		tile: "bg-warning-soft text-warning-strong",
		bar: "bg-warning",
	},
	{
		label: "Selesai",
		status: "completed",
		tile: "bg-success-soft text-success-strong",
		bar: "bg-success",
	},
	{
		label: "Diterima",
		status: "accepted",
		tile: "bg-muted text-muted-foreground",
		bar: "bg-muted-foreground/40",
	},
	{
		label: "Dalam Peninjauan",
		status: "under_review",
		tile: "bg-brand-soft text-brand",
		bar: "bg-brand",
	},
] as const satisfies ReadonlyArray<{
	label: string;
	status: DashboardStatus["label"];
	tile: string;
	bar: string;
}>;

function countStatus(
	statuses: DashboardStatus[],
	label: DashboardStatus["label"],
) {
	return statuses.find((item) => item.label === label)?.count ?? 0;
}

function monthLabel(month: string) {
	const [year, value] = month.split("-").map(Number);
	return monthFormatter.format(new Date(Date.UTC(year, value - 1, 1)));
}

function monthOptions(month: string) {
	const [year, value] = month.split("-").map(Number);
	return Array.from({ length: 12 }, (_, offset) => {
		const date = new Date(Date.UTC(year, value - 1 - offset, 1));
		const option = `${date.getUTCFullYear()}-${String(
			date.getUTCMonth() + 1,
		).padStart(2, "0")}`;
		return { value: option, label: monthFormatter.format(date) };
	});
}

function relativeTime(iso: string) {
	const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
	if (minutes < 1) return "Baru saja";
	if (minutes < 60) return relativeFormatter.format(-minutes, "minute");
	const hours = Math.round(minutes / 60);
	if (hours < 24) return relativeFormatter.format(-hours, "hour");
	const days = Math.round(hours / 24);
	if (days < 30) return relativeFormatter.format(-days, "day");
	return dateFormatter.format(new Date(iso));
}

function ActivityItem({ item }: { item: DashboardActivity }) {
	const style = activityIcons[item.handlingStatus ?? "response"];
	const Icon = style.icon;
	return (
		<li className="flex items-start gap-2 py-2">
			<span
				className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${style.className}`}
			>
				<Icon className="size-2.75" />
			</span>
			<div className="min-w-0">
				<p className="line-clamp-1 text-[10.5px] font-medium text-foreground">
					{item.title}
				</p>
				<p className="text-[9px] text-muted-foreground">
					{item.handlingStatus
						? `Status: ${statusLabels[item.handlingStatus]}`
						: "Tanggapan resmi dikirim"}
					{" · "}
					{relativeTime(item.createdAt)}
				</p>
			</div>
		</li>
	);
}

export function DashboardPage({
	data,
	month,
}: {
	data: DashboardData;
	month: string;
}) {
	const router = useRouter();
	const { overview, statuses, recent, topics, activity } = data;
	const total = overview.totalAspirations;
	const percentOf = (value: number) =>
		total > 0
			? `${Math.round((value / total) * 100)}% dari total aspirasi`
			: "Belum ada aspirasi";
	const reviewing = countStatus(statuses, "under_review");
	const inProgress = countStatus(statuses, "in_progress");
	const completed = countStatus(statuses, "completed");
	const rejected = countStatus(statuses, "rejected");

	const progressTotal =
		progressItems.reduce(
			(sum, item) => sum + countStatus(statuses, item.status),
			0,
		) || 1;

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
				<div className="flex flex-wrap items-center gap-2">
					<Select
						value={month}
						onValueChange={(value) => {
							void router.navigate({ to: "/", search: { month: value } });
						}}
					>
						<SelectTrigger
							aria-label="Pilih bulan"
							className="h-9 gap-2 bg-card px-3 text-xs font-semibold"
						>
							<CalendarDays className="size-3.5 text-muted-foreground" />
							<SelectValue />
						</SelectTrigger>
						<SelectContent position="popper">
							{monthOptions(month).map((option) => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<Button
						variant="outline"
						size="sm"
						className="h-9 gap-2 px-3"
						onClick={() => {
							void router.invalidate();
						}}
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

			<section
				className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6"
				aria-label="Ringkasan"
			>
				<StatCard
					label="Total Aspirasi Masuk"
					value={total}
					delta={monthLabel(month)}
					tone="info"
				/>
				<StatCard
					label="Menunggu Peninjauan"
					value={reviewing}
					delta="Perlu ditinjau admin"
					tone="review"
				/>
				<StatCard
					label="Dipublikasikan"
					value={overview.publishedAspirations}
					delta={percentOf(overview.publishedAspirations)}
					tone="published"
				/>
				<StatCard
					label="Sedang Diproses"
					value={inProgress}
					delta="Dalam penanganan"
					tone="progress"
				/>
				<StatCard
					label="Selesai"
					value={completed}
					delta="Telah ditindaklanjuti"
					tone="done"
				/>
				<StatCard
					label="Ditolak"
					value={rejected}
					delta={percentOf(rejected)}
					tone="danger"
				/>
			</section>

			<div className="grid grid-cols-1 gap-3 xl:grid-cols-[1fr_344px]">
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

					<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
						<div className="flex items-center justify-between pb-3">
							<h2 className="font-heading text-[13.5px] font-bold text-foreground">
								Progres Penanganan
							</h2>
							<span className="text-[9px] text-muted-foreground">
								Data {monthLabel(month)}
							</span>
						</div>
						<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
							{progressItems.map((item) => (
								<div
									key={item.status}
									className={`flex flex-col gap-0.5 rounded-md px-3 py-2 ${item.tile}`}
								>
									<span className="font-heading text-lg font-bold tabular-nums">
										{countStatus(statuses, item.status)}
									</span>
									<span className="text-[9px] font-medium">{item.label}</span>
								</div>
							))}
						</div>
						<div
							className="mt-3 flex h-2 overflow-hidden rounded-full bg-muted"
							role="img"
							aria-label="Distribusi progres penanganan"
						>
							{progressItems.map((item) => (
								<div
									key={item.status}
									className={item.bar}
									style={{
										width: `${(countStatus(statuses, item.status) / progressTotal) * 100}%`,
									}}
								/>
							))}
						</div>
					</Card>
				</div>

				<div className="flex flex-col gap-3">
					<Card className="gap-0 border border-brand bg-brand p-4.5 text-white shadow-card ring-0">
						<div className="flex items-center justify-between pb-2">
							<h2 className="font-heading text-[12.5px] font-bold">
								Antrean Peninjauan
							</h2>
							<span className="rounded-md bg-white/15 px-2 py-0.5 text-[8.5px] font-semibold">
								Perlu tindakan
							</span>
						</div>
						<p className="font-heading text-3xl font-bold tabular-nums">
							{reviewing}
						</p>
						<p className="text-[10px] text-white/70">
							aspirasi menunggu tinjauan
						</p>
						<Button
							asChild
							size="sm"
							className="mt-3 w-full gap-2 bg-white text-brand hover:bg-white/90"
						>
							<Link to="/aspirations">
								<ArrowRight className="size-3.25" />
								Tinjau Sekarang
							</Link>
						</Button>
						<p className="mt-2 text-center text-[9px] text-white/60">
							{reviewing} perlu pemeriksaan
						</p>
					</Card>

					<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
						<div className="flex items-center justify-between pb-2.5">
							<h2 className="font-heading text-[12.5px] font-bold text-foreground">
								Top 10 Topik
							</h2>
							<span className="rounded-md bg-muted px-2 py-0.5 text-[8.5px] font-semibold text-foreground">
								Bulanan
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

					<Card className="gap-0 border border-border p-4.5 shadow-card ring-0">
						<h2 className="pb-1.5 font-heading text-[12.5px] font-bold text-foreground">
							Aktivitas Terbaru
						</h2>
						{activity.length === 0 ? (
							<p className="py-4 text-center text-xs text-muted-foreground">
								Belum ada aktivitas.
							</p>
						) : (
							<ul className="divide-y divide-border">
								{activity.map((item) => (
									<ActivityItem key={item.id} item={item} />
								))}
							</ul>
						)}
					</Card>
				</div>
			</div>
		</div>
	);
}
