import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/")({
	component: Home,
});

function Home() {
	return (
		<div className="p-8">
			<h1 className="text-3xl font-bold">Beranda</h1>
			<p className="mt-2 text-muted-foreground">
				Ringkasan aspirasi akan tampil di sini.
			</p>
		</div>
	);
}
