import { createFileRoute } from "@tanstack/react-router";
import { getCategories, SubmitAspirationForm } from "#/features/aspiration";

export const Route = createFileRoute("/_app/aspirations/new")({
	loader: async () => {
		const result = await getCategories();
		return { categories: result.ok ? result.data : [] };
	},
	component: NewAspirationPage,
});

function NewAspirationPage() {
	const { categories } = Route.useLoaderData();
	return (
		<div className="mx-auto w-full max-w-3xl px-6 py-10">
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
