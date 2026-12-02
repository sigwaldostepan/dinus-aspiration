import { createFileRoute, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AspirationDetail, getAspirationDetail } from "#/features/aspiration";

export const Route = createFileRoute("/_app/aspirations/$aspirationId")({
	loader: async ({ params }) => {
		const result = await getAspirationDetail(params.aspirationId);
		if (!result.ok) throw new Error(result.message);
		return { aspiration: result.data };
	},
	component: AspirationDetailPage,
});

function AspirationDetailPage() {
	const { aspiration } = Route.useLoaderData();
	const router = useRouter();
	return (
		<div className="mx-auto w-full max-w-6xl px-6 py-8">
			<button
				type="button"
				onClick={() => router.history.back()}
				className="mb-4 inline-flex items-center gap-1 text-sm text-action-strong hover:underline"
			>
				<ArrowLeft className="size-4" />
				Kembali
			</button>
			<AspirationDetail aspiration={aspiration} />
		</div>
	);
}
