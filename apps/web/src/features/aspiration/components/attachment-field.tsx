import { File as FileIcon, Upload, X } from "lucide-react";
import { type DragEvent, useState } from "react";
import { ATTACHMENT_ACCEPT, MAX_ATTACHMENTS } from "../constants";
import { appendFiles, formatSize } from "../forms/create-aspiration";
import { FieldError } from "./field-error";

type FileFieldState = {
	value: File[];
	meta: { errors: unknown[] };
};

export function AttachmentField({
	field,
}: {
	field: {
		state: FileFieldState;
		handleChange: (files: File[]) => void;
	};
}) {
	const [dragging, setDragging] = useState(false);

	function handleDrop(event: DragEvent<HTMLLabelElement>) {
		event.preventDefault();
		setDragging(false);
		field.handleChange(
			appendFiles(field.state.value, event.dataTransfer.files),
		);
	}

	return (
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
	);
}
