import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function DashboardQueueCard({ reviewing }: { reviewing: number }) {
	return (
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
			<p className="text-[10px] text-white/70">aspirasi menunggu tinjauan</p>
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
	);
}
