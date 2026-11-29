import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/")({
	component: Dashboard,
});

function Dashboard() {
	return (
		<div className="p-8">
			<h1 className="text-3xl font-bold">Dashboard Pengelola</h1>
			<p className="mt-2 text-muted-foreground">
				Ringkasan aspirasi masuk akan tampil di sini.
			</p>
		</div>
	);
}
