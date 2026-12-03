import { Button } from "@dinus-aspiration/ui/components/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@dinus-aspiration/ui/components/table";
import { Eye, FolderOpen, Pencil, Trash2 } from "lucide-react";
import { formatDate } from "#/lib/format";
import type { AdminCategory } from "../types";

type CategoryTableProps = {
	categories: AdminCategory[];
	loading: boolean;
	busyId: string | null;
	onToggle: (category: AdminCategory) => void;
	onEdit: (category: AdminCategory) => void;
	onView: (category: AdminCategory) => void;
	onDelete: (category: AdminCategory) => void;
};

export function CategoryTable({
	categories,
	loading,
	busyId,
	onToggle,
	onEdit,
	onView,
	onDelete,
}: CategoryTableProps) {
	return (
		<Table>
			<TableHeader>
				<TableRow className="bg-muted/40">
					<TableHead className="px-4 text-[9.5px] font-bold tracking-wide text-muted-foreground">
						KATEGORI
					</TableHead>
					<TableHead className="text-[9.5px] font-bold tracking-wide text-muted-foreground">
						JUMLAH ASPIRASI
					</TableHead>
					<TableHead className="text-[9.5px] font-bold tracking-wide text-muted-foreground">
						STATUS
					</TableHead>
					<TableHead className="text-[9.5px] font-bold tracking-wide text-muted-foreground">
						TERAKHIR DIPERBARUI
					</TableHead>
					<TableHead className="px-4 text-right text-[9.5px] font-bold tracking-wide text-muted-foreground">
						AKSI
					</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{categories.length ? (
					categories.map((category) => (
						<CategoryRow
							key={category.id}
							category={category}
							busy={busyId === category.id}
							onToggle={onToggle}
							onEdit={onEdit}
							onView={onView}
							onDelete={onDelete}
						/>
					))
				) : (
					<TableRow>
						<TableCell
							colSpan={5}
							className="py-10 text-center text-xs text-muted-foreground"
						>
							{loading
								? "Memuat kategori..."
								: "Tidak ada kategori yang cocok."}
						</TableCell>
					</TableRow>
				)}
			</TableBody>
		</Table>
	);
}

function CategoryRow({
	category,
	busy,
	onToggle,
	onEdit,
	onView,
	onDelete,
}: {
	category: AdminCategory;
	busy: boolean;
	onToggle: (category: AdminCategory) => void;
	onEdit: (category: AdminCategory) => void;
	onView: (category: AdminCategory) => void;
	onDelete: (category: AdminCategory) => void;
}) {
	return (
		<TableRow>
			<TableCell className="max-w-[420px] px-4 py-2.5 whitespace-normal">
				<div className="flex items-start gap-2.5">
					<div className="grid size-7 shrink-0 place-items-center rounded-md bg-brand-soft text-brand">
						<FolderOpen className="size-3.5" />
					</div>
					<div className="min-w-0">
						<p className="font-heading text-[11.5px] font-semibold text-foreground">
							{category.name}
						</p>
						<p className="truncate text-[9.5px] text-muted-foreground">
							{category.description || "Belum ada deskripsi."}
						</p>
					</div>
				</div>
			</TableCell>
			<TableCell className="text-[10.5px] text-subtle-foreground">
				{category.aspirationCount} aspirasi
			</TableCell>
			<TableCell>
				<div className="flex items-center gap-2">
					<button
						type="button"
						role="switch"
						aria-checked={category.active}
						aria-label={`${category.active ? "Nonaktifkan" : "Aktifkan"} ${category.name}`}
						disabled={busy}
						onClick={() => onToggle(category)}
						className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${
							category.active ? "bg-action" : "bg-muted"
						}`}
					>
						<span
							className={`size-4 rounded-full bg-white shadow transition-transform ${
								category.active ? "translate-x-[18px]" : "translate-x-0.5"
							}`}
						/>
					</button>
					<span
						className={`text-[10.5px] font-medium ${
							category.active ? "text-foreground" : "text-muted-foreground"
						}`}
					>
						{category.active ? "Aktif" : "Nonaktif"}
					</span>
				</div>
			</TableCell>
			<TableCell className="text-[10.5px] text-subtle-foreground">
				{formatDate(category.updatedAt)}
			</TableCell>
			<TableCell className="px-4">
				<div className="flex items-center justify-end gap-1">
					<Button
						size="icon-xs"
						variant="ghost"
						aria-label={`Edit ${category.name}`}
						onClick={() => onEdit(category)}
					>
						<Pencil className="size-3.5" />
					</Button>
					<Button
						size="icon-xs"
						variant="ghost"
						aria-label={`Lihat ${category.name}`}
						onClick={() => onView(category)}
					>
						<Eye className="size-3.5" />
					</Button>
					<Button
						size="icon-xs"
						variant="ghost"
						aria-label={`Hapus ${category.name}`}
						disabled={category.aspirationCount > 0 || busy}
						title={
							category.aspirationCount > 0
								? "Gabungkan kategori terlebih dahulu."
								: undefined
						}
						className="text-destructive hover:bg-destructive-soft"
						onClick={() => onDelete(category)}
					>
						<Trash2 className="size-3.5" />
					</Button>
				</div>
			</TableCell>
		</TableRow>
	);
}
