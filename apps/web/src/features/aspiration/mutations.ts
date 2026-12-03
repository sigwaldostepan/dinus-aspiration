import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import {
	confirmAttachment,
	createAspiration,
	createAspirationComment,
	toggleAspirationVote,
	toggleCommentLike,
	uploadAttachment,
} from "./api";
import { aspirationKeys } from "./queries";
import type { CreateAspirationInput } from "./types";

export function useToggleVoteMutation(id: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => unwrap(toggleAspirationVote(id)),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: aspirationKeys.detail(id) }),
	});
}

export function useCreateCommentMutation(id: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: {
			body: string;
			parentId?: string;
			isAnonymous?: boolean;
		}) => unwrap(createAspirationComment(id, input)),
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({
					queryKey: aspirationKeys.comments(id),
				}),
				queryClient.invalidateQueries({ queryKey: aspirationKeys.detail(id) }),
			]),
	});
}

export function useToggleCommentLikeMutation(id: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (commentId: string) => unwrap(toggleCommentLike(commentId)),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: aspirationKeys.comments(id) }),
	});
}

type CreateAspirationRequest = {
	input: CreateAspirationInput;
	files: File[];
};

export function useCreateAspirationMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ input, files }: CreateAspirationRequest) => {
			const { uploads } = await unwrap(createAspiration(input));
			const failed: string[] = [];
			for (const [index, upload] of uploads.entries()) {
				const file = files[index];
				if (!(await uploadAttachment(upload.url, file))) {
					failed.push(file.name);
					continue;
				}
				const confirmed = await confirmAttachment(upload.attachmentId);
				if (!confirmed.ok) failed.push(file.name);
			}
			return failed;
		},
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: aspirationKeys.mine() }),
	});
}
