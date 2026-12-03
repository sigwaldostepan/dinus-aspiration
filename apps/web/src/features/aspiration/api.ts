import { api } from "#/lib/api";
import type {
	Aspiration,
	AspirationCategory,
	AspirationComment,
	AspirationDetail,
	CreateAspirationInput,
	MyAspiration,
	PublishedList,
	TimelineStep,
} from "./types";

export function getCategories() {
	return api<AspirationCategory[]>("/aspirations/categories");
}

export function getMyAspirations() {
	return api<MyAspiration[]>("/aspirations/mine");
}

export function getPublishedAspirations(query: URLSearchParams) {
	return api<PublishedList>(`/aspirations/published?${query.toString()}`);
}

export function getAspirationDetail(id: string) {
	return api<AspirationDetail>(`/aspirations/${id}`);
}

export function getAspirationComments(id: string) {
	return api<AspirationComment[]>(`/aspirations/${id}/comments`);
}

export function getAspirationResponses(id: string) {
	return api<TimelineStep[]>(`/aspirations/${id}/responses`);
}

export function toggleAspirationVote(id: string) {
	return api<{ voteCount: number; supportedByMe: boolean }>(
		`/aspirations/${id}/votes`,
		{ method: "POST" },
	);
}

export function createAspirationComment(
	id: string,
	input: { body: string; parentId?: string; isAnonymous?: boolean },
) {
	return api<{ id: string }>(`/aspirations/${id}/comments`, {
		method: "POST",
		body: JSON.stringify(input),
	});
}

export function toggleCommentLike(commentId: string) {
	return api<{ likeCount: number; likedByMe: boolean }>(
		`/aspirations/comments/${commentId}/likes`,
		{ method: "POST" },
	);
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
