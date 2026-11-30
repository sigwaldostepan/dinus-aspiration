import { useForm } from "@tanstack/react-form";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { confirmAttachment, createAspiration, uploadAttachment } from "../api";
import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS } from "../constants";

function validateTitle(value: string) {
	if (!value.trim()) return "Judul aspirasi wajib diisi.";
	if (value.length > 120) return "Judul maksimal 120 karakter.";
	return undefined;
}

function validateCategory(value: string | null) {
	if (!value) return "Pilih kategori aspirasi.";
	return undefined;
}

function validateDescription(value: string) {
	if (!value.trim()) return "Deskripsi aspirasi wajib diisi.";
	if (value.length > 1000) return "Deskripsi maksimal 1000 karakter.";
	return undefined;
}

function validateFiles(value: File[]) {
	if (value.length > MAX_ATTACHMENTS)
		return `Maksimal ${MAX_ATTACHMENTS} berkas.`;
	const oversized = value.find((file) => file.size > MAX_ATTACHMENT_BYTES);
	if (oversized) return `${oversized.name} melebihi 5 MB.`;
	return undefined;
}

function validateDeclaration(value: boolean) {
	if (!value) return "Centang pernyataan sebelum mengirim.";
	return undefined;
}

export const aspirationValidators = {
	title: {
		onChange: ({ value }: { value: string }) => validateTitle(value),
		onBlur: ({ value }: { value: string }) => validateTitle(value),
	},
	categoryId: {
		onChange: ({ value }: { value: string | null }) => validateCategory(value),
		onSubmit: ({ value }: { value: string | null }) => validateCategory(value),
	},
	description: {
		onChange: ({ value }: { value: string }) => validateDescription(value),
		onBlur: ({ value }: { value: string }) => validateDescription(value),
	},
	files: {
		onChange: ({ value }: { value: File[] }) => validateFiles(value),
		onSubmit: ({ value }: { value: File[] }) => validateFiles(value),
	},
	declared: {
		onSubmit: ({ value }: { value: boolean }) => validateDeclaration(value),
	},
};

export function appendFiles(
	current: File[],
	selected: FileList | File[] | null,
) {
	return [...current, ...Array.from(selected ?? [])];
}

export function formatSize(bytes: number) {
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

export function useCreateAspirationForm() {
	const router = useRouter();
	const [submitError, setSubmitError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			title: "",
			description: "",
			categoryId: null as string | null,
			files: [] as File[],
			anonymous: false,
			declared: false,
		},
		onSubmit: async ({ value }) => {
			setSubmitError(null);
			if (!value.categoryId) return;
			const result = await createAspiration({
				title: value.title,
				description: value.description,
				categoryId: value.categoryId,
				isAnonymous: value.anonymous,
				attachments: value.files.map((file) => ({
					name: file.name,
					type: file.type,
					size: file.size,
				})),
				declaration: true,
			});

			if (!result.ok) return setSubmitError(result.message);

			const failed: string[] = [];
			for (let index = 0; index < result.data.uploads.length; index++) {
				const upload = result.data.uploads[index];
				const file = value.files[index];
				const uploaded = await uploadAttachment(upload.url, file);
				if (!uploaded) {
					failed.push(file.name);
					continue;
				}
				const confirmed = await confirmAttachment(upload.attachmentId);
				if (!confirmed.ok) failed.push(file.name);
			}

			if (failed.length > 0) {
				return setSubmitError(
					`Aspirasi tersimpan, tetapi berkas berikut gagal diunggah: ${failed.join(", ")}.`,
				);
			}

			await router.navigate({ to: "/aspirations/mine" });
		},
	});

	return { form, submitError };
}
