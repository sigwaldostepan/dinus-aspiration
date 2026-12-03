import { Button } from "@dinus-aspiration/ui/components/button";
import { Card } from "@dinus-aspiration/ui/components/card";
import { FolderCheck, FolderOpen, FolderX, Inbox, Plus } from "lucide-react";
import { useState } from "react";
import { SummaryCard } from "#/components/summary-card";
import { errorMessage } from "#/lib/api";
import {
	useDeleteCategoryMutation,
	useToggleCategoryMutation,
} from "../mutations";
import { useCategoryList } from "../queries";
import type { AdminCategory } from "../types";
import { CategoryFormDialog } from "./category-form-dialog";
import { CategoryMergeBanner } from "./category-merge-banner";
import { CategoryTable } from "./category-table";
import { CategoryToolbar, type StatusFilter } from "./category-toolbar";
import { MergeDialog } from "./merge-dialog";

type FormState = {
	mode: "add" | "edit" | "view";
	category: AdminCategory | null;
} | null;

export function CategoryManagementPage() {
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState<StatusFilter>("all");
	const [notice, setNotice] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);
	const [form, setForm] = useState<FormState>(null);
	const [mergeOpen, setMergeOpen] = useState(false);

	const { data, isPending, isFetching, error: listError } = useCategoryList();
	const categories = data ?? [];
	const loading = isPending || isFetching;
	const error = actionError ?? listError?.message ?? null;

	const toggleMutation = useToggleCategoryMutation();
	const deleteMutation = useDeleteCategoryMutation();
	const busyId =
		(toggleMutation.isPending && toggleMutation.variables?.id) ||
		(deleteMutation.isPending && deleteMutation.variables) ||
		null;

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

	function closeDialogs() {
		setForm(null);
		setMergeOpen(false);
	}

	async function toggle(category: AdminCategory) {
		setActionError(null);
		try {
			await toggleMutation.mutateAsync({
				id: category.id,
				active: !category.active,
			});
		} catch (caught) {
			setActionError(errorMessage(caught));
		}
	}

	async function remove(category: AdminCategory) {
		if (
			!window.confirm(
				`Hapus kategori “${category.name}”? Tindakan ini tidak dapat dibatalkan.`,
			)
		)
			return;

		setActionError(null);
		try {
			await deleteMutation.mutateAsync(category.id);
		} catch (caught) {
			setActionError(errorMessage(caught));
			return;
		}
		setNotice(`Kategori “${category.name}” dihapus.`);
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
				<CategoryToolbar
					total={total}
					inactiveCount={inactiveCount}
					search={search}
					status={status}
					onSearchChange={setSearch}
					onStatusChange={setStatus}
				/>
				<CategoryTable
					categories={filtered}
					loading={loading}
					busyId={busyId}
					onToggle={toggle}
					onEdit={(category) => setForm({ mode: "edit", category })}
					onView={(category) => setForm({ mode: "view", category })}
					onDelete={remove}
				/>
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

			<CategoryMergeBanner onMerge={() => setMergeOpen(true)} />

			<CategoryFormDialog
				open={form !== null}
				mode={form?.mode ?? "add"}
				category={form?.category ?? null}
				onOpenChange={(open) => {
					if (!open) setForm(null);
				}}
				onSaved={closeDialogs}
			/>
			<MergeDialog
				open={mergeOpen}
				categories={categories}
				onOpenChange={setMergeOpen}
				onMerged={(moved) => {
					setNotice(`${moved} aspirasi berhasil dipindahkan.`);
					closeDialogs();
				}}
			/>
		</div>
	);
}
