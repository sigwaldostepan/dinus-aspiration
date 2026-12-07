import { createFileRoute, redirect } from "@tanstack/react-router";
import { LoginForm, meQueryOptions } from "#/features/auth";

export const Route = createFileRoute("/login")({
	head: () => ({
		meta: [{ title: "Masuk | Admin Dinus Aspiration" }],
	}),
	loader: async ({ context }) => {
		const user = await context.queryClient.ensureQueryData(meQueryOptions);
		if (user) throw redirect({ to: "/" });
	},
	component: LoginForm,
});
