import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import { saveOfficialResponse, updateHandling } from "./api";
import { responseKeys } from "./queries";
import type { HandlingStatus } from "./types";

function useInvalidateResponses() {
	const queryClient = useQueryClient();
	return () => queryClient.invalidateQueries({ queryKey: responseKeys.all });
}

export function useUpdateResponseHandlingMutation() {
	const invalidate = useInvalidateResponses();
	return useMutation({
		mutationFn: ({
			id,
			handlingStatus,
		}: {
			id: string;
			handlingStatus: HandlingStatus;
		}) => unwrap(updateHandling(id, handlingStatus)),
		onSuccess: invalidate,
	});
}

export function useSaveResponseMutation() {
	const invalidate = useInvalidateResponses();
	return useMutation({
		mutationFn: ({ id, text }: { id: string; text: string }) =>
			unwrap(saveOfficialResponse(id, text)),
		onSuccess: invalidate,
	});
}
