import { countStatus } from "../constants";
import type { DashboardStatus } from "../types";
import { monthLabel } from "./month";
import { StatCard } from "./stat-card";

export function DashboardStatCards({
	month,
	total,
	published,
	statuses,
}: {
	month: string;
	total: number;
	published: number;
	statuses: DashboardStatus[];
}) {
	const percentOf = (value: number) =>
		total > 0
			? `${Math.round((value / total) * 100)}% dari total aspirasi`
			: "Belum ada aspirasi";

	return (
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
				value={countStatus(statuses, "under_review")}
				delta="Perlu ditinjau admin"
				tone="review"
			/>
			<StatCard
				label="Dipublikasikan"
				value={published}
				delta={percentOf(published)}
				tone="published"
			/>
			<StatCard
				label="Sedang Diproses"
				value={countStatus(statuses, "in_progress")}
				delta="Dalam penanganan"
				tone="progress"
			/>
			<StatCard
				label="Selesai"
				value={countStatus(statuses, "completed")}
				delta="Telah ditindaklanjuti"
				tone="done"
			/>
			<StatCard
				label="Ditolak"
				value={countStatus(statuses, "rejected")}
				delta={percentOf(countStatus(statuses, "rejected"))}
				tone="danger"
			/>
		</section>
	);
}
