import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { Input } from "@dinus-aspiration/ui/components/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@dinus-aspiration/ui/components/table";
import {
	ArrowRightLeft,
	Eye,
	FolderCheck,
	FolderOpen,
	FolderX,
	Inbox,
	Pencil,
	Plus,
	Search,
	Trash2,
	TriangleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import { SummaryCard } from "#/components/summary-card";
import { formatDate } from "#/lib/format";
import { deleteCategory, listCategories, setCategoryActive } from "../api";
import type { AdminCategory } from "../types";
import { CategoryFormDialog } from "./category-form-dialog";
import { MergeDialog } from "./merge-dialog";

type StatusFilter = "all" | "active" | "inactive";

type FormState = {
	mode: "add" | "edit" | "view";
	category: AdminCategory | null;
} | null;

const selectClass =
	"h-9 rounded-lg border border-input bg-card px-2.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function CategoryManagementPage() {
	const [categories, setCategories] = useState<AdminCategory[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState<StatusFilter>("all");
	const [refresh, setRefresh] = useState(0);
	const [busyId, setBusyId] = useState<string | null>(null);
	const [form, setForm] = useState<FormState>(null);
	const [mergeOpen, setMergeOpen] = useState(false);

	// biome-ignore lint/correctness/useExhaustiveDependencies: refresh re-runs the fetch after a mutation
	useEffect(() => {
		let cancelled = false;
		setLoading(true);

		listCategories().then((result) => {
			if (cancelled) return;
			setLoading(false);
			if (!result.ok) {
				setError(result.message);
				return;
			}
			setError(null);
			setCategories(result.data);
		});

		return () => {
			cancelled = true;
		};
	}, [refresh]);

	const total = categories.length;
	const activeCount = categories.filter((category) => category.active).length;
	const inactiveCount = total - activeCount;
	const aspirationCount = categories.reduce(
		(sum, category) => sum + category.aspirationCount,
		0,
	);

	const keyword = search.trim().toLowerCase();
	const filtered = categories.filter((category) => {
		const matchesKeyword =
			!keyword ||
			category.name.toLowerCase().includes(keyword) ||
			category.description.toLowerCase().includes(keyword);
		const matchesStatus =
			status === "all" ||
			(status === "active" ? category.active : !category.active);
		return matchesKeyword && matchesStatus;
	});

	function reload() {
		setForm(null);
		setMergeOpen(false);
		setRefresh((value) => value + 1);
	}

	async function toggle(category: AdminCategory) {
		setBusyId(category.id);
		setError(null);
		const result = await setCategoryActive(category.id, !category.active);
		setBusyId(null);
		if (!result.ok) {
			setError(result.message);
			return;
		}
		setRefresh((value) => value + 1);
	}

	async function remove(category: AdminCategory) {
		if (
			!window.confirm(
				`Hapus kategori “${category.name}”? Tindakan ini tidak dapat dibatalkan.`,
			)
		)
			return;

		setBusyId(category.id);
		setError(null);
		const result = await deleteCategory(category.id);
		setBusyId(null);
		if (!result.ok) {
			setError(result.message);
			return;
		}
		setNotice(`Kategori “${category.name}” dihapus.`);
		setRefresh((value) => value + 1);
	}

	return (
		<div className="flex flex-col gap-4">
			<header className="flex flex-wrap items-start justify-between gap-3">
				<div className="flex flex-col gap-1">
					<h1 className="font-heading text-2xl font-bold text-foreground">
						Manajemen Kategori
					</h1>
					<p className="text-xs text-subtle-foreground">
						Kelola kategori aspirasi yang digunakan mahasiswa saat mengirim
						masukan.
					</p>
				</div>
				<Button
					size="sm"
					className="h-9 gap-2 px-3"
					onClick={() => setForm({ mode: "add", category: null })}
				>
					<Plus className="size-3.5" />
					Tambah Kategori
				</Button>
			</header>

			<section
				className="grid grid-cols-2 gap-3 md:grid-cols-4"
				aria-label="Ringkasan kategori"
			>
				<SummaryCard
					label="Total Kategori"
					value={total}
					tone="info"
					icon={FolderOpen}
				/>
				<SummaryCard
					label="Kategori Aktif"
					value={activeCount}
					tone="success"
					icon={FolderCheck}
				/>
				<SummaryCard
					label="Nonaktif"
					value={inactiveCount}
					tone="warning"
					icon={FolderX}
				/>
				<SummaryCard
					label="Aspirasi Terkait"
					value={aspirationCount}
					tone="action"
					icon={Inbox}
				/>
			</section>

			{error && (
				<p
					role="alert"
					className="rounded-lg bg-destructive-soft px-3 py-2 text-xs text-destructive-strong"
				>
					{error}
				</p>
			)}
			{notice && (
				<p className="rounded-lg bg-success-soft px-3 py-2 text-xs text-success-strong">
					{notice}
				</p>
			)}

			<Card className="gap-0 border border-border p-0 shadow-card ring-0">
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
								onChange={(event) => setSearch(event.target.value)}
								placeholder="Cari kategori..."
								className="h-9 bg-card pl-8 text-xs"
							/>
						</div>
						<select
							aria-label="Filter status kategori"
							value={status}
							onChange={(event) =>
								setStatus(event.target.value as StatusFilter)
							}
							className={selectClass}
						>
							<option value="all">Semua Status</option>
							<option value="active">Aktif</option>
							<option value="inactive">Nonaktif</option>
						</select>
					</div>
				</div>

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
						{filtered.length ? (
							filtered.map((category) => (
								<TableRow key={category.id}>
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
												disabled={busyId === category.id}
												onClick={() => toggle(category)}
												className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${
													category.active ? "bg-action" : "bg-muted"
												}`}
											>
												<span
													className={`size-4 rounded-full bg-white shadow transition-transform ${
														category.active
															? "translate-x-[18px]"
															: "translate-x-0.5"
													}`}
												/>
											</button>
											<span
												className={`text-[10.5px] font-medium ${
													category.active
														? "text-foreground"
														: "text-muted-foreground"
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
												onClick={() => setForm({ mode: "edit", category })}
											>
												<Pencil className="size-3.5" />
											</Button>
											<Button
												size="icon-xs"
												variant="ghost"
												aria-label={`Lihat ${category.name}`}
												onClick={() => setForm({ mode: "view", category })}
											>
												<Eye className="size-3.5" />
											</Button>
											<Button
												size="icon-xs"
												variant="ghost"
												aria-label={`Hapus ${category.name}`}
												disabled={
													category.aspirationCount > 0 || busyId === category.id
												}
												title={
													category.aspirationCount > 0
														? "Gabungkan kategori terlebih dahulu."
														: undefined
												}
												className="text-destructive hover:bg-destructive-soft"
												onClick={() => remove(category)}
											>
												<Trash2 className="size-3.5" />
											</Button>
										</div>
									</TableCell>
								</TableRow>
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

				<div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
					<p className="text-[10px] text-muted-foreground">
						Menampilkan {filtered.length} dari {total} kategori
						{loading && " · memuat..."}
					</p>
					<p className="text-[10px] text-muted-foreground">
						Urutan kategori mengikuti preferensi tampilan mahasiswa.
					</p>
				</div>
			</Card>

			<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3">
				<div className="flex items-start gap-2.5">
					<div className="grid size-7 shrink-0 place-items-center rounded-md bg-white/70 text-warning">
						<TriangleAlert className="size-3.5" />
					</div>
					<div>
						<p className="text-[11.5px] font-semibold text-warning-strong">
							Kategori dengan aspirasi terkait tidak dapat dihapus
						</p>
						<p className="text-[10px] text-warning-strong/80">
							Gunakan proses penggabungan (reassign) agar aspirasi tetap
							memiliki kategori yang valid.
						</p>
					</div>
				</div>
				<Button
					variant="outline"
					size="sm"
					className="h-8 gap-2 border-warning/30 bg-white px-3 text-warning-strong"
					onClick={() => setMergeOpen(true)}
				>
					<ArrowRightLeft className="size-3.5" />
					Gabungkan Kategori
				</Button>
			</div>

			<CategoryFormDialog
				open={form !== null}
				mode={form?.mode ?? "add"}
				category={form?.category ?? null}
				onOpenChange={(open) => {
					if (!open) setForm(null);
				}}
				onSaved={reload}
			/>
			<MergeDialog
				open={mergeOpen}
				categories={categories}
				onOpenChange={setMergeOpen}
				onMerged={(moved) => {
					setNotice(`${moved} aspirasi berhasil dipindahkan.`);
					reload();
				}}
			/>
		</div>
	);
}
