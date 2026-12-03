import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import { rejectAspiration, saveOfficialResponse, updateHandling } from "./api";
import { aspirationKeys } from "./queries";
import type { ActiveHandlingStatus } from "./types";

function useInvalidateAspirations() {
	const queryClient = useQueryClient();
	return () => queryClient.invalidateQueries({ queryKey: aspirationKeys.all });
}

export function useRejectAspirationMutation() {
	const invalidate = useInvalidateAspirations();
	return useMutation({
		mutationFn: ({ id, reason }: { id: string; reason: string }) =>
			unwrap(rejectAspiration(id, reason)),
		onSuccess: invalidate,
	});
}

export function useUpdateHandlingMutation() {
	const invalidate = useInvalidateAspirations();
	return useMutation({
		mutationFn: ({
			id,
			handlingStatus,
		}: {
			id: string;
			handlingStatus: ActiveHandlingStatus;
		}) => unwrap(updateHandling(id, handlingStatus)),
		onSuccess: invalidate,
	});
}

export function useSaveOfficialResponseMutation() {
	const invalidate = useInvalidateAspirations();
	return useMutation({
		mutationFn: ({ id, text }: { id: string; text: string }) =>
			unwrap(saveOfficialResponse(id, text)),
		onSuccess: invalidate,
	});
}
