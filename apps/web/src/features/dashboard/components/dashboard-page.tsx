import { Button } from "@dinus-aspiration/ui/components/button";
import { Link } from "@tanstack/react-router";
import { CircleCheck, CircleHelp, Inbox, Megaphone, Plus } from "lucide-react";
import { buildStatusBuckets } from "../status";
import type { DashboardAspiration, DashboardTopic } from "../types";
import { MyAspirationsCard } from "./my-aspirations-card";
import { StatCard } from "./stat-card";
import { StatusCard } from "./status-card";
import { TopicsCard } from "./topics-card";

export function DashboardPage({
	userName,
	mine,
	topics,
}: {
	userName: string;
	mine: DashboardAspiration[];
	topics: DashboardTopic[];
}) {
	const firstName = userName.trim().split(/\s+/)[0] || userName;
	const total = mine.length;
	const buckets = buildStatusBuckets(mine);
	const count = (key: string) =>
		buckets.find((bucket) => bucket.key === key)?.count ?? 0;
	const published = count("published");
	const inProgress = count("in_progress");
	const completed = count("completed");

	return (
		<div className="mx-auto w-full max-w-6xl px-6 py-8">
			<header className="flex flex-wrap items-center justify-between gap-4">
				<div>
					<h1 className="font-heading text-3xl font-bold">
						Selamat datang kembali, {firstName}
					</h1>
					<p className="mt-1 text-sm text-subtle-foreground">
						Pantau perkembangan aspirasi dan tanggapan pihak kampus.
					</p>
				</div>
				<Button asChild size="lg" className="gap-2">
					<Link to="/aspirations/new">
						<Plus className="size-4" />
						Sampaikan Aspirasi
					</Link>
				</Button>
			</header>

			<section
				className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
				aria-label="Ringkasan aspirasi"
			>
				<StatCard
					icon={Inbox}
					label="Total Aspirasi"
					value={total}
					hint="Seluruh aspirasi Anda"
					tone="brand"
				/>
				<StatCard
					icon={Megaphone}
					label="Dipublikasikan"
					value={published}
					hint="Lolos moderasi"
					tone="success"
				/>
				<StatCard
					icon={CircleHelp}
					label="Sedang Diproses"
					value={inProgress}
					hint="Sedang ditangani"
					tone="warning"
				/>
				<StatCard
					icon={CircleCheck}
					label="Selesai"
					value={completed}
					hint="Telah ditindaklanjuti"
					tone="action"
				/>
			</section>

			<div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_376px]">
				<MyAspirationsCard items={mine} />
				<div className="flex flex-col gap-3">
					<StatusCard items={mine} />
					<TopicsCard topics={topics} />
				</div>
			</div>
		</div>
	);
}
