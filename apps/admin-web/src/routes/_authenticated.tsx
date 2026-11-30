import {
	createFileRoute,
	Outlet,
	redirect,
	useRouter,
	useRouterState,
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
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const title = pathname.startsWith("/aspirations")
		? "Manajemen Aspirasi"
		: pathname.startsWith("/categories")
			? "Manajemen Kategori"
			: "Dashboard Pengelolaan Aspirasi";

	async function handleLogout() {
		await logout();
		await router.invalidate();
	}

	return (
		<CampusShell
			title={title}
			userName={user.name}
			userEmail={user.email}
			onLogout={handleLogout}
		>
			<Outlet />
		</CampusShell>
	);
}
