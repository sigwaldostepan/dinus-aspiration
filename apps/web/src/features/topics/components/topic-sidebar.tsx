import { Card } from "@dinus-aspiration/ui/components/card";
import { FileText, KeyRound, Layers, RefreshCw } from "lucide-react";
import type { TopicList, TopicSummaryItem } from "../types";
import { dateTimeFormatter, formatPeriod } from "./topic-format";

const PIPELINE_STEPS = [
	{
		title: "Praproses Teks",
		description:
			"Pembersihan, normalisasi, dan penghapusan kata tidak relevan.",
	},
	{
		title: "Ekstraksi Fitur",
		description: "Pembobotan kata kunci (TF-IDF) pada teks aspirasi.",
	},
	{
		title: "Pengelompokan",
		description: "Aspirasi serupa dikelompokkan menjadi satu topik.",
	},
	{
		title: "Agregasi Mingguan",
		description: "Frekuensi topik dihitung per minggu dan bulan.",
	},
];

export function TopicSidebar({ list }: { list: TopicList }) {
	const { summary, previous } = list;

	return (
		<div className="flex flex-col gap-6">
			<Card className="gap-3 border border-border p-5 shadow-card ring-0">
				<h2 className="font-heading text-base font-semibold">
					Ringkasan Analisis
				</h2>
				<div className="flex flex-col divide-y divide-border">
					<SummaryRow
						icon={FileText}
						label="Aspirasi dianalisis"
						value={`${summary.analyzedCount} aspirasi`}
					/>
					<SummaryRow
						icon={Layers}
						label="Jumlah topik terbentuk"
						value={`${summary.topicCount} topik`}
					/>
					<SummaryRow
						icon={KeyRound}
						label="Kata kunci dominan"
						value={`${summary.dominantKeywordCount} kata`}
					/>
					<SummaryRow
						icon={RefreshCw}
						label="Pembaruan terakhir"
						value={
							summary.updatedAt
								? dateTimeFormatter.format(new Date(summary.updatedAt))
								: "-"
						}
					/>
				</div>
			</Card>

			<Card className="gap-3 border border-border p-5 shadow-card ring-0">
				<h2 className="font-heading text-base font-semibold">
					Bagaimana Topik Dibentuk
				</h2>
				<ol className="flex flex-col gap-3">
					{PIPELINE_STEPS.map((step, index) => (
						<li key={step.title} className="flex gap-3">
							<span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-xs font-semibold text-success-strong">
								{index + 1}
							</span>
							<div>
								<p className="text-sm font-semibold">{step.title}</p>
								<p className="text-xs text-subtle-foreground">
									{step.description}
								</p>
							</div>
						</li>
					))}
				</ol>
			</Card>

			<Card className="gap-3 border border-border p-5 shadow-card ring-0">
				<div className="flex items-center justify-between">
					<h2 className="font-heading text-base font-semibold">
						{previous.period.type === "week"
							? "Minggu Sebelumnya"
							: "Bulan Sebelumnya"}
					</h2>
					<span className="text-xs text-subtle-foreground">
						{formatPeriod(
							previous.period.start,
							previous.period.end,
							previous.period.type,
						)}
					</span>
				</div>
				{previous.items.length === 0 ? (
					<p className="text-sm text-subtle-foreground">Belum ada data.</p>
				) : (
					<div className="flex flex-col divide-y divide-border">
						{previous.items.map((item) => (
							<PreviousItem key={item.id} item={item} />
						))}
					</div>
				)}
			</Card>
		</div>
	);
}

function SummaryRow({
	icon: Icon,
	label,
	value,
}: {
	icon: typeof FileText;
	label: string;
	value: string;
}) {
	return (
		<div className="flex items-center gap-3 py-2">
			<div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-subtle-foreground">
				<Icon className="size-4" />
			</div>
			<span className="flex-1 text-sm text-subtle-foreground">{label}</span>
			<span className="text-sm font-semibold tabular-nums">{value}</span>
		</div>
	);
}

function PreviousItem({ item }: { item: TopicSummaryItem }) {
	return (
		<div className="flex items-center gap-3 py-1.5 text-sm">
			<span className="w-5 font-medium text-subtle-foreground tabular-nums">
				{String(item.rank).padStart(2, "0")}
			</span>
			<span className="flex-1 truncate">{item.label}</span>
			<span className="font-semibold tabular-nums">{item.aspirationCount}</span>
		</div>
	);
}
