import { Input } from "@dinus-aspiration/ui/components/input";
import { Search } from "lucide-react";

export type StatusFilter = "all" | "active" | "inactive";

const selectClass =
	"h-9 rounded-lg border border-input bg-card px-2.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function CategoryToolbar({
	total,
	inactiveCount,
	search,
	status,
	onSearchChange,
	onStatusChange,
}: {
	total: number;
	inactiveCount: number;
	search: string;
	status: StatusFilter;
	onSearchChange: (value: string) => void;
	onStatusChange: (value: StatusFilter) => void;
}) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
			<div>
				<h2 className="font-heading text-sm font-bold text-foreground">
					Daftar Kategori
				</h2>
				<p className="text-[10px] text-muted-foreground">
					{total} kategori · {inactiveCount} kategori dinonaktifkan
				</p>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<div className="relative min-w-[180px]">
					<Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
					<Input
						value={search}
						onChange={(event) => onSearchChange(event.target.value)}
						placeholder="Cari kategori..."
						className="h-9 bg-card pl-8 text-xs"
					/>
				</div>
				<select
					aria-label="Filter status kategori"
					value={status}
					onChange={(event) =>
						onStatusChange(event.target.value as StatusFilter)
					}
					className={selectClass}
				>
					<option value="all">Semua Status</option>
					<option value="active">Aktif</option>
					<option value="inactive">Nonaktif</option>
				</select>
			</div>
		</div>
	);
}
