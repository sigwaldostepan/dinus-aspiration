import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import { updateTopicDescription } from "./api";
import { analyticsKeys } from "./queries";

export function useUpdateTopicDescriptionMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, description }: { id: string; description: string }) =>
			unwrap(updateTopicDescription(id, description)),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: analyticsKeys.all }),
	});
}
