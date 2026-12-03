import { Badge } from "@dinus-aspiration/ui/components/badge";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, MessageSquare, ThumbsUp } from "lucide-react";
import type { TopicSearch } from "../search-params";
import type { TopicDetail, TopicPeriodType } from "../types";

const PERIOD_LABEL: Record<TopicPeriodType, string> = {
	week: "Mingguan",
	month: "Bulanan",
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	timeZone: "Asia/Jakarta",
});

export function TopicDetailPage({
	topic,
	search,
}: {
	topic: TopicDetail;
	search: TopicSearch;
}) {
	const navigate = useNavigate({ from: "/topics/$topicId" });

	function update(next: Partial<TopicSearch>) {
		navigate({ search: { ...search, ...next } });
	}

	const periodType = topic.period.type;
	const periodStart = dateFormatter.format(new Date(topic.period.start));
	const periodEnd = dateFormatter.format(
		new Date(new Date(topic.period.end).getTime() - 1),
	);

	return (
		<div className="mx-auto w-full max-w-6xl px-6 py-8">
			<Link
				to="/topics"
				search={{ period: search.period, date: search.date }}
				className="mb-4 inline-flex items-center gap-1 text-sm text-action-strong hover:underline"
			>
				← Kembali ke Topik Populer
			</Link>

			<Card className="border border-border p-6 shadow-card ring-0">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div className="min-w-0 flex-1">
						<h1 className="font-heading text-3xl font-bold">{topic.label}</h1>
						{topic.description && (
							<p className="mt-2 max-w-3xl text-sm text-subtle-foreground">
								{topic.description}
							</p>
						)}
						{topic.keywords && topic.keywords.length > 0 && (
							<div className="mt-4 flex flex-wrap gap-1.5">
								{topic.keywords.map((keyword) => (
									<Badge
										key={keyword}
										variant="secondary"
										className="bg-muted text-subtle-foreground"
									>
										{keyword}
									</Badge>
								))}
							</div>
						)}
					</div>
					<div className="flex items-center gap-2">
						<select
							aria-label="Jenis periode"
							value={search.period}
							onChange={(event) =>
								update({ period: event.target.value as TopicPeriodType })
							}
							className="h-9 rounded-md border border-border bg-background px-3 text-sm"
						>
							{(Object.keys(PERIOD_LABEL) as TopicPeriodType[]).map((type) => (
								<option key={type} value={type}>
									{PERIOD_LABEL[type]}
								</option>
							))}
						</select>
						<input
							type="date"
							aria-label="Pilih tanggal"
							value={search.date ?? ""}
							onChange={(event) =>
								update({ date: event.target.value || undefined })
							}
							className="h-9 rounded-md border border-border bg-background px-3 text-sm"
						/>
					</div>
				</div>
				<p className="mt-4 text-xs text-muted-foreground">
					Periode {periodType === "month" ? "bulan" : "minggu"}: {periodStart} –{" "}
					{periodEnd}
				</p>
			</Card>

			<div className="mt-6 grid gap-4 sm:grid-cols-2">
				<StatCard
					icon={MessageSquare}
					label="Aspirasi Terkait"
					value={topic.stats.aspirationCount}
				/>
				<StatCard
					icon={ThumbsUp}
					label="Total Dukungan"
					value={topic.stats.totalSupport}
				/>
			</div>

			<section className="mt-8">
				<h2 className="font-heading text-xl font-semibold">Aspirasi Terkait</h2>
				<div className="mt-4 flex flex-col gap-3">
					{topic.aspirations.length === 0 ? (
						<p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
							Tidak ada aspirasi terkait pada periode ini.
						</p>
					) : (
						topic.aspirations.map((item) => (
							<Card
								key={item.id}
								className="flex-row items-center gap-4 border border-border p-4 shadow-card ring-0"
							>
								<div className="min-w-0 flex-1">
									<h3 className="truncate font-medium">{item.title}</h3>
									<p className="text-xs text-muted-foreground">
										{dateFormatter.format(new Date(item.publishedAt))}
									</p>
								</div>
								<span className="flex shrink-0 items-center gap-1 text-sm text-subtle-foreground tabular-nums">
									<ThumbsUp className="size-3.5" />
									{item.supportCount}
								</span>
								<Link
									to="/aspirations/$aspirationId"
									params={{ aspirationId: item.id }}
									className="flex shrink-0 items-center gap-1 text-sm font-medium text-action-strong hover:underline"
								>
									Baca
									<ArrowRight className="size-3.5" />
								</Link>
							</Card>
						))
					)}
				</div>
			</section>
		</div>
	);
}

function StatCard({
	icon: Icon,
	label,
	value,
}: {
	icon: typeof MessageSquare;
	label: string;
	value: number;
}) {
	return (
		<Card className="flex-row items-center gap-4 border border-border p-5 shadow-card ring-0">
			<div className="flex size-10 items-center justify-center rounded-lg bg-brand-soft text-brand">
				<Icon className="size-5" />
			</div>
			<div>
				<p className="text-xs text-muted-foreground">{label}</p>
				<p className="font-heading text-2xl font-bold tabular-nums">
					{value.toLocaleString("id-ID")}
				</p>
			</div>
		</Card>
	);
}
