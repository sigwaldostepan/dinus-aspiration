import { createFileRoute } from "@tanstack/react-router";
import { categoriesQuery, SubmitAspirationForm } from "#/features/aspiration";

export const Route = createFileRoute("/_app/aspirations/new")({
	head: () => ({
		meta: [{ title: "Sampaikan Aspirasi | Dinus Aspiration" }],
	}),
	loader: async ({ context }) => {
		const categories = await context.queryClient.ensureQueryData(
			categoriesQuery(),
		);
		return { categories };
	},
	component: NewAspirationPage,
});

function NewAspirationPage() {
	const { categories } = Route.useLoaderData();
	return (
		<div className="mx-auto w-full max-w-6xl px-6 py-8">
			<h1 className="font-heading text-3xl font-bold">Sampaikan Aspirasi</h1>
			<p className="mt-2 text-sm text-muted-foreground">
				Tuliskan masukan Anda secara jelas agar mudah ditindaklanjuti oleh pihak
				kampus.
			</p>
			<div className="mt-8">
				<SubmitAspirationForm categories={categories} />
			</div>
		</div>
	);
}
