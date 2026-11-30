import { api } from "#/lib/api";
import type {
	Aspiration,
	AspirationCategory,
	CreateAspirationInput,
} from "./types";

export function getCategories() {
	return api<AspirationCategory[]>("/aspirations/categories");
}

export function getMyAspirations() {
	return api<Aspiration[]>("/aspirations/mine");
}

export function createAspiration(input: CreateAspirationInput) {
	return api<{
		aspiration: Aspiration;
		uploads: { attachmentId: string; url: string }[];
	}>("/aspirations", {
		method: "POST",
		body: JSON.stringify(input),
	});
}

export async function uploadAttachment(url: string, file: File) {
	const response = await fetch(url, {
		method: "PUT",
		headers: { "content-type": file.type },
		body: file,
	});
	return response.ok;
}

export function confirmAttachment(attachmentId: string) {
	return api<void>(`/aspirations/attachments/${attachmentId}/confirm`, {
		method: "POST",
	});
}
