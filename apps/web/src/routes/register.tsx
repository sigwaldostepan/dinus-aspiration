import { createFileRoute, redirect } from "@tanstack/react-router";
import { getMe, RegisterForm } from "#/features/auth";

export const Route = createFileRoute("/register")({
	loader: async () => {
		const user = await getMe();
		if (user) throw redirect({ to: "/" });
	},
	component: RegisterForm,
});
