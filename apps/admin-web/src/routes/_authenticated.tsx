import {
	createFileRoute,
	Outlet,
	redirect,
	useRouter,
	useRouterState,
} from "@tanstack/react-router";
import { CampusShell } from "#/components/layout/campus-shell";
import { meQueryOptions, useLogoutMutation } from "#/features/auth";

export const Route = createFileRoute("/_authenticated")({
	loader: async ({ context }) => {
		const user = await context.queryClient.ensureQueryData(meQueryOptions);
		if (!user) throw redirect({ to: "/login" });
		return { user };
	},
	component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
	const { user } = Route.useLoaderData();
	const router = useRouter();
	const logoutMutation = useLogoutMutation();
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const title = pathname.startsWith("/aspirations")
		? "Manajemen Aspirasi"
		: pathname.startsWith("/categories")
			? "Manajemen Kategori"
			: "Dashboard Pengelolaan Aspirasi";

	async function handleLogout() {
		await logoutMutation.mutateAsync();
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
