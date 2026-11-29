import { Button } from "@dinus-aspiration/ui/components/button";
import {
	createFileRoute,
	Outlet,
	redirect,
	useRouter,
} from "@tanstack/react-router";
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
		<div className="min-h-screen">
			<header className="flex items-center justify-between border-b px-6 py-3">
				<span className="font-semibold">Dinus Aspiration · Pengelola</span>
				<div className="flex items-center gap-4 text-sm">
					<span className="text-muted-foreground">{user.name}</span>
					<Button variant="outline" size="sm" onClick={handleLogout}>
						Keluar
					</Button>
				</div>
			</header>
			<Outlet />
		</div>
	);
}
