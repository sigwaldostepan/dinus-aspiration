import { createFileRoute, useRouter } from "@tanstack/react-router";
import { getMe, logout } from "#/features/auth";
import { HomePage } from "#/features/home";

export const Route = createFileRoute("/")({
	loader: () => getMe(),
	component: IndexPage,
});

function IndexPage() {
	const user = Route.useLoaderData();
	const router = useRouter();

	async function handleLogout() {
		await logout();
		await router.invalidate();
	}

	return <HomePage user={user} onLogout={handleLogout} />;
}
