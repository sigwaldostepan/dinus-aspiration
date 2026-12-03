import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import { login, logout } from "./api";
import { meQueryOptions } from "./queries";

export function useLoginMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			email,
			password,
			remember,
		}: {
			email: string;
			password: string;
			remember: boolean;
		}) => unwrap(login(email, password, remember)),
		onSuccess: ({ user }) => {
			queryClient.setQueryData(meQueryOptions.queryKey, user);
		},
	});
}

export function useLogoutMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => unwrap(logout()),
		onSuccess: () => {
			queryClient.setQueryData(meQueryOptions.queryKey, null);
		},
	});
}
