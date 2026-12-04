import { createFileRoute } from "@tanstack/react-router";
import { MyAspirationsList, myAspirationsQuery } from "#/features/aspiration";

export const Route = createFileRoute("/_app/my-aspirations")({
	head: () => ({
		meta: [{ title: "Aspirasi Saya | Dinus Aspiration" }],
	}),
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(myAspirationsQuery()),
	component: MyAspirationsPage,
});

function MyAspirationsPage() {
	const items = Route.useLoaderData();
	return (
		<div className="mx-auto w-full max-w-6xl px-6 py-8">
			<h1 className="font-heading text-3xl font-bold">Aspirasi Saya</h1>
			<p className="mt-2 text-sm text-muted-foreground">
				Pantau status moderasi dan penanganan aspirasi yang pernah Anda kirim.
			</p>
			<div className="mt-8">
				<MyAspirationsList items={items} />
			</div>
		</div>
	);
}
