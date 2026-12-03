import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppLayout } from "#/components/layout/app-layout";
import { meQueryOptions } from "#/features/auth";

export const Route = createFileRoute("/_app")({
	loader: async ({ context }) => {
		const user = await context.queryClient.ensureQueryData(meQueryOptions);
		if (!user) throw redirect({ to: "/login" });
		return { user };
	},
	component: AppRouteLayout,
});

function AppRouteLayout() {
	const { user } = Route.useLoaderData();
	return (
		<AppLayout user={user}>
			<Outlet />
		</AppLayout>
	);
}
