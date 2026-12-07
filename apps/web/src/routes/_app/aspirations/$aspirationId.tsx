import { createFileRoute, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AspirationDetail, aspirationDetailQuery } from "#/features/aspiration";

export const Route = createFileRoute("/_app/aspirations/$aspirationId")({
	head: () => ({
		meta: [{ title: "Detail Aspirasi | Dinus Aspiration" }],
	}),
	loader: async ({ context, params }) => {
		const aspiration = await context.queryClient.ensureQueryData(
			aspirationDetailQuery(params.aspirationId),
		);
		return { aspiration };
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
