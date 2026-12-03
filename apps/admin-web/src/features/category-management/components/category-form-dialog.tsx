import { Button } from "@dinus-aspiration/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@dinus-aspiration/ui/components/dialog";
import { Input } from "@dinus-aspiration/ui/components/input";
import { Label } from "@dinus-aspiration/ui/components/label";
import { Textarea } from "@dinus-aspiration/ui/components/textarea";
import { FolderOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { ApiError } from "#/lib/api";
import { formatDate } from "#/lib/format";
import {
	useCreateCategoryMutation,
	useUpdateCategoryMutation,
} from "../mutations";
import type { AdminCategory } from "../types";

type CategoryFormDialogProps = {
	open: boolean;
	mode: "add" | "edit" | "view";
	category: AdminCategory | null;
	onOpenChange: (open: boolean) => void;
	onSaved: () => void;
};

export function CategoryFormDialog({
	open,
	mode,
	category,
	onOpenChange,
	onSaved,
}: CategoryFormDialogProps) {
	const createMutation = useCreateCategoryMutation();
	const updateMutation = useUpdateCategoryMutation();
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [error, setError] = useState<string | null>(null);
	const busy = createMutation.isPending || updateMutation.isPending;

	useEffect(() => {
		if (!open) return;
		setName(category?.name ?? "");
		setDescription(category?.description ?? "");
		setError(null);
	}, [open, category]);

	const title =
		mode === "add"
			? "Tambah Kategori"
			: mode === "edit"
				? "Edit Kategori"
				: "Detail Kategori";

	async function handleSave() {
		const trimmed = name.trim();
		if (!trimmed) {
			setError("Nama kategori wajib diisi.");
			return;
		}

		setError(null);
		const input = { name: trimmed, description: description.trim() };
		try {
			if (mode === "edit" && category)
				await updateMutation.mutateAsync({ id: category.id, input });
			else await createMutation.mutateAsync(input);
		} catch (caught) {
			if (caught instanceof ApiError) setError(caught.message);
			else throw caught;
			return;
		}
		onSaved();
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<div className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
						<FolderOpen className="size-5" />
					</div>
					<DialogTitle className="font-heading text-lg font-bold">
						{title}
					</DialogTitle>
					<DialogDescription>
						{mode === "view"
							? "Informasi kategori yang digunakan mahasiswa saat mengirim masukan."
							: "Kategori membantu mahasiswa memilih topik yang paling sesuai."}
					</DialogDescription>
				</DialogHeader>

				{mode === "view" && category ? (
					<div className="flex flex-col gap-2 text-xs">
						<div className="flex items-center justify-between gap-3">
							<span className="text-muted-foreground">Nama</span>
							<span className="font-medium text-foreground">
								{category.name}
							</span>
						</div>
						<div className="flex items-start justify-between gap-3">
							<span className="text-muted-foreground">Deskripsi</span>
							<span className="max-w-[70%] text-right font-medium text-foreground">
								{category.description || "—"}
							</span>
						</div>
						<div className="flex items-center justify-between gap-3">
							<span className="text-muted-foreground">Jumlah aspirasi</span>
							<span className="font-medium text-foreground">
								{category.aspirationCount} aspirasi
							</span>
						</div>
						<div className="flex items-center justify-between gap-3">
							<span className="text-muted-foreground">Status</span>
							<span className="font-medium text-foreground">
								{category.active ? "Aktif" : "Nonaktif"}
							</span>
						</div>
						<div className="flex items-center justify-between gap-3">
							<span className="text-muted-foreground">Terakhir diperbarui</span>
							<span className="font-medium text-foreground">
								{formatDate(category.updatedAt)}
							</span>
						</div>
					</div>
				) : (
					<div className="space-y-3">
						<div className="space-y-2">
							<Label htmlFor="category-name">Nama Kategori *</Label>
							<Input
								id="category-name"
								value={name}
								maxLength={80}
								onChange={(event) => setName(event.target.value)}
								placeholder="Contoh: Beasiswa dan Kesejahteraan"
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="category-description">Deskripsi Singkat</Label>
							<Textarea
								id="category-description"
								value={description}
								maxLength={300}
								onChange={(event) => setDescription(event.target.value)}
								placeholder="Jelaskan cakupan kategori ini"
								className="min-h-20"
							/>
						</div>
						{error && (
							<p role="alert" className="text-xs text-destructive">
								{error}
							</p>
						)}
					</div>
				)}

				<DialogFooter>
					{mode === "view" ? (
						<Button onClick={() => onOpenChange(false)}>Tutup</Button>
					) : (
						<>
							<Button variant="outline" onClick={() => onOpenChange(false)}>
								Batal
							</Button>
							<Button onClick={handleSave} disabled={busy}>
								{busy ? "Menyimpan..." : "Simpan Kategori"}
							</Button>
						</>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
