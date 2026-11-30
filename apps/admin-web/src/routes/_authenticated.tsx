import {
	createFileRoute,
	Outlet,
	redirect,
	useRouter,
} from "@tanstack/react-router";
import { CampusShell } from "#/components/layout/campus-shell";
import { getMe, logout } from "#/features/auth";

export const Route = createFileRoute("/_authenticated")({
	loader: async () => {
		const user = await getMe();
		if (!user) throw redirect({ to: "/login" });
		return { user };
	},
	staleTime: 5 * 60 * 1000,
	component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
	const { user } = Route.useLoaderData();
	const router = useRouter();

	async function handleLogout() {
		await logout();
		await router.invalidate();
	}

	return (
		<CampusShell
			title="Dashboard Pengelolaan Aspirasi"
			userName={user.name}
			userEmail={user.email}
			onLogout={handleLogout}
		>
			<Outlet />
		</CampusShell>
	);
}
