import { createFileRoute, redirect } from "@tanstack/react-router";
import { getMe, LoginForm } from "#/features/auth";

export const Route = createFileRoute("/login")({
	loader: async () => {
		const user = await getMe();
		if (user) throw redirect({ to: "/" });
	},
	component: LoginForm,
});
