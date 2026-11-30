import { Button } from "@dinus-aspiration/ui/components/button";
import { Input } from "@dinus-aspiration/ui/components/input";
import { Textarea } from "@dinus-aspiration/ui/components/textarea";
import {
	Building2,
	Clock,
	Ellipsis,
	EyeOff,
	File as FileIcon,
	FileText,
	GraduationCap,
	Laptop,
	Leaf,
	Lightbulb,
	ListChecks,
	type LucideIcon,
	PenLine,
	Save,
	Send,
	Upload,
	Users,
	X,
} from "lucide-react";
import { type DragEvent, useState } from "react";
import { ATTACHMENT_ACCEPT, MAX_ATTACHMENTS } from "../constants";
import {
	appendFiles,
	aspirationValidators,
	formatSize,
	useCreateAspirationForm,
} from "../forms/create-aspiration";
import type { AspirationCategory } from "../types";

const categoryIcons: Record<string, LucideIcon> = {
	akademik: GraduationCap,
	"fasilitas-kampus": Building2,
	"layanan-administrasi": FileText,
	"teknologi-dan-si": Laptop,
	"kegiatan-mahasiswa": Users,
	"lingkungan-kampus": Leaf,
	lainnya: Ellipsis,
};

function FieldError({ errors }: { errors: unknown[] }) {
	if (errors.length === 0) return null;
	return (
		<p role="alert" className="text-xs text-destructive">
			{String(errors[0])}
		</p>
	);
}

export function SubmitAspirationForm({
	categories,
}: {
	categories: AspirationCategory[];
}) {
	const [dragging, setDragging] = useState(false);
	const { form, submitError } = useCreateAspirationForm();

	function handleDrop(event: DragEvent<HTMLLabelElement>) {
		event.preventDefault();
		setDragging(false);
		form.setFieldValue(
			"files",
			appendFiles(form.getFieldValue("files"), event.dataTransfer.files),
		);
	}

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				event.stopPropagation();
				form.handleSubmit();
			}}
			className="rounded-2xl border bg-card p-8 shadow-sm"
			noValidate
		>
			<div className="flex items-start justify-between gap-4">
				<div>
					<h2 className="text-lg font-semibold">Informasi Aspirasi</h2>
					<p className="mt-1 text-xs text-muted-foreground">
						Kolom bertanda * wajib diisi
					</p>
				</div>
				<span className="inline-flex items-center gap-1.5 rounded-full bg-action-soft px-3 py-1 text-xs font-medium text-action-strong">
					<ListChecks className="size-3.5" />
					Langkah 1 dari 2
				</span>
			</div>

			<form.Field name="title" validators={aspirationValidators.title}>
				{(field) => (
					<div className="mt-6 space-y-2">
						<div className="flex items-center justify-between">
							<label htmlFor={field.name} className="text-sm font-medium">
								Judul Aspirasi *
							</label>
							<span className="text-xs text-muted-foreground">
								{field.state.value.length} / 120
							</span>
						</div>
						<div className="relative">
							<PenLine className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								id={field.name}
								name={field.name}
								maxLength={120}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.value)}
								placeholder="Contoh: Jam operasional perpustakaan perlu diperpanjang hingga 22.00"
								className="h-11 bg-muted/60 pl-9"
							/>
						</div>
						<FieldError errors={field.state.meta.errors} />
					</div>
				)}
			</form.Field>

			<hr className="my-6 border-border" />

			<form.Field
				name="categoryId"
				validators={aspirationValidators.categoryId}
			>
				{(field) => (
					<fieldset className="space-y-3">
						<div className="flex items-center justify-between">
							<legend className="text-sm font-medium">
								Kategori Aspirasi *
							</legend>
							<span className="text-xs text-muted-foreground">
								Pilih kategori yang paling sesuai
							</span>
						</div>
						<div className="flex flex-wrap gap-2">
							{categories.map((category) => {
								const Icon = categoryIcons[category.slug] ?? Ellipsis;
								const selected = field.state.value === category.id;
								return (
									<Button
										key={category.id}
										type="button"
										variant="outline"
										aria-pressed={selected}
										onClick={() => field.handleChange(category.id)}
										className={
											selected
												? "border-transparent bg-action-strong text-white hover:bg-action-strong/90 hover:text-white"
												: "bg-card"
										}
									>
										<Icon className="size-4" />
										{category.name}
									</Button>
								);
							})}
						</div>
						<FieldError errors={field.state.meta.errors} />
					</fieldset>
				)}
			</form.Field>

			<hr className="my-6 border-border" />

			<form.Field
				name="description"
				validators={aspirationValidators.description}
			>
				{(field) => (
					<div className="space-y-2">
						<div className="flex items-center justify-between">
							<label htmlFor={field.name} className="text-sm font-medium">
								Deskripsi Aspirasi *
							</label>
							<span className="text-xs text-muted-foreground">
								{field.state.value.length} / 1000
							</span>
						</div>
						<Textarea
							id={field.name}
							name={field.name}
							rows={8}
							maxLength={1000}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
							placeholder="Jelaskan kondisi yang Anda alami, lokasi kejadian, serta usulan solusi yang diharapkan."
							className="bg-muted/60 p-4"
						/>
						<FieldError errors={field.state.meta.errors} />
						<p className="flex items-center gap-1.5 text-xs text-muted-foreground">
							<Lightbulb className="size-3.5" />
							Sertakan detail lokasi dan waktu agar penanganan lebih cepat.
						</p>
					</div>
				)}
			</form.Field>

			<hr className="my-6 border-border" />

			<form.Field name="files" validators={aspirationValidators.files}>
				{(field) => (
					<div className="space-y-3">
						<div className="flex items-center justify-between">
							<span className="text-sm font-medium">Lampiran Pendukung</span>
							<span className="text-xs text-muted-foreground">
								Opsional · maks. {MAX_ATTACHMENTS} berkas
							</span>
						</div>
						<label
							htmlFor="attachments"
							onDragOver={(event) => {
								event.preventDefault();
								setDragging(true);
							}}
							onDragLeave={() => setDragging(false)}
							onDrop={handleDrop}
							className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-8 text-center transition-colors ${
								dragging
									? "border-action bg-action-soft"
									: "border-border bg-muted/40"
							}`}
						>
							<span className="flex size-10 items-center justify-center rounded-full bg-card text-muted-foreground">
								<Upload className="size-5" />
							</span>
							<span className="text-sm font-medium">
								Tarik berkas ke sini atau pilih dari perangkat
							</span>
							<span className="text-xs text-muted-foreground">
								JPG, PNG, atau PDF · maks. 5 MB per berkas
							</span>
							<input
								id="attachments"
								type="file"
								multiple
								accept={ATTACHMENT_ACCEPT}
								className="sr-only"
								onChange={(event) =>
									field.handleChange(
										appendFiles(field.state.value, event.target.files),
									)
								}
							/>
						</label>
						<FieldError errors={field.state.meta.errors} />
						{field.state.value.length > 0 && (
							<ul className="space-y-2">
								{field.state.value.map((file, index) => (
									<li
										key={`${file.name}-${file.size}`}
										className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5 text-sm"
									>
										<span className="flex size-8 items-center justify-center rounded-lg bg-card text-muted-foreground">
											<FileIcon className="size-4" />
										</span>
										<span className="min-w-0 flex-1 truncate">{file.name}</span>
										<span className="text-xs text-muted-foreground">
											{formatSize(file.size)}
										</span>
										<button
											type="button"
											aria-label={`Hapus ${file.name}`}
											className="text-muted-foreground hover:text-foreground"
											onClick={() =>
												field.handleChange(
													field.state.value.filter((_, i) => i !== index),
												)
											}
										>
											<X className="size-4" />
										</button>
									</li>
								))}
							</ul>
						)}
					</div>
				)}
			</form.Field>

			<hr className="my-6 border-border" />

			<div className="rounded-xl bg-muted/60 px-4">
				<form.Field name="anonymous">
					{(field) => (
						<label className="flex items-start gap-3 py-3 text-sm">
							<input
								type="checkbox"
								checked={field.state.value}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.checked)}
								className="mt-0.5 size-4 accent-action-strong"
							/>
							<span>
								<span className="flex items-center gap-1.5 font-medium">
									<EyeOff className="size-4" />
									Kirim sebagai anonim
								</span>
								<span className="text-xs text-muted-foreground">
									Nama Anda tidak ditampilkan pada aspirasi ini.
								</span>
							</span>
						</label>
					)}
				</form.Field>

				<form.Field name="declared" validators={aspirationValidators.declared}>
					{(field) => (
						<div className="space-y-2">
							<label className="flex items-start gap-3 py-3 text-sm">
								<input
									type="checkbox"
									checked={field.state.value}
									onBlur={field.handleBlur}
									onChange={(event) => field.handleChange(event.target.checked)}
									className="mt-0.5 size-4 accent-action-strong"
								/>
								Saya menyatakan aspirasi ini benar, bukan duplikat, dan dapat
								dipertanggungjawabkan.
							</label>
							<FieldError errors={field.state.meta.errors} />
						</div>
					)}
				</form.Field>
			</div>

			<p className="mt-4 flex items-center gap-2 rounded-lg bg-amber-50 px-4 py-2.5 text-xs text-amber-700">
				<Clock className="size-4" />
				Aspirasi ditinjau pihak kampus sebelum dipublikasikan, maksimal 2×24 jam
				kerja.
			</p>

			{submitError && (
				<p role="alert" className="mt-4 text-sm text-destructive">
					{submitError}
				</p>
			)}

			<div className="mt-6 flex flex-wrap items-center justify-end gap-3">
				<Button type="button" variant="outline" className="h-10 px-4">
					<Save className="size-4" />
					Simpan Draf
				</Button>
				<form.Subscribe selector={(state) => state.isSubmitting}>
					{(isSubmitting) => (
						<Button
							type="submit"
							disabled={isSubmitting}
							className="h-10 bg-action-strong px-5 text-white hover:bg-action-strong/90"
						>
							<Send className="size-4" />
							{isSubmitting ? "Mengirim..." : "Kirim Aspirasi"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
