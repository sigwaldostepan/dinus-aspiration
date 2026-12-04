import { createFileRoute, redirect } from "@tanstack/react-router";
import { meQueryOptions, RegisterForm } from "#/features/auth";

export const Route = createFileRoute("/register")({
	head: () => ({
		meta: [{ title: "Daftar | Dinus Aspiration" }],
	}),
	loader: async ({ context }) => {
		const user = await context.queryClient.ensureQueryData(meQueryOptions);
		if (user) throw redirect({ to: "/" });
	},
	component: RegisterForm,
});
