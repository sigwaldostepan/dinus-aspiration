import { createFileRoute, useRouter } from "@tanstack/react-router";
import { AppLayout } from "#/components/layout/app-layout";
import { getMyAspirations } from "#/features/aspiration";
import { getMe, logout } from "#/features/auth";
import { type DashboardData, DashboardPage } from "#/features/dashboard";
import { HomePage } from "#/features/home";
import { getTopTopics } from "#/features/topics";

export const Route = createFileRoute("/")({
	loader: async () => {
		const user = await getMe();
		if (!user) return { user: null, dashboard: null };

		const [mine, topics] = await Promise.all([
			getMyAspirations(),
			getTopTopics("week"),
		]);

		const dashboard: DashboardData = {
			mine: mine.ok ? mine.data : [],
			topics: topics.ok ? topics.data.items : [],
		};

		return { user, dashboard };
	},
	component: IndexPage,
});

function IndexPage() {
	const { user, dashboard } = Route.useLoaderData();
	const router = useRouter();

	async function handleLogout() {
		await logout();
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
