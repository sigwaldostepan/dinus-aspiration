import { createFileRoute, useRouter } from "@tanstack/react-router";
import { AppLayout } from "#/components/layout/app-layout";
import { myAspirationsQuery } from "#/features/aspiration";
import { meQueryOptions, useLogoutMutation } from "#/features/auth";
import { type DashboardData, DashboardPage } from "#/features/dashboard";
import { HomePage } from "#/features/home";
import { topicListQuery } from "#/features/topics";

export const Route = createFileRoute("/")({
	head: () => ({
		meta: [{ title: "Beranda | Dinus Aspiration" }],
	}),
	loader: async ({ context }) => {
		const user = await context.queryClient.ensureQueryData(meQueryOptions);
		if (!user) return { user: null, dashboard: null };

		const [mine, topics] = await Promise.all([
			context.queryClient.ensureQueryData(myAspirationsQuery()),
			context.queryClient.ensureQueryData(topicListQuery("week")),
		]);

		const dashboard: DashboardData = {
			mine,
			topics: topics.items,
		};

		return { user, dashboard };
	},
	component: IndexPage,
});

function IndexPage() {
	const { user, dashboard } = Route.useLoaderData();
	const router = useRouter();
	const logoutMutation = useLogoutMutation();

	async function handleLogout() {
		await logoutMutation.mutateAsync();
		await router.invalidate();
	}

	if (!user) return <HomePage user={null} onLogout={handleLogout} />;

	const data = dashboard ?? { mine: [], topics: [] };

	return (
		<AppLayout user={user}>
			<DashboardPage
				userName={user.name}
				mine={data.mine}
				topics={data.topics}
			/>
		</AppLayout>
	);
}
