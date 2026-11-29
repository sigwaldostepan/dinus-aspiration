import { categories } from "../mock-data";

export function CategoryGrid() {
	return (
		<nav
			aria-label="Kategori aspirasi"
			className="grid grid-cols-2 items-start gap-3 md:grid-cols-4 xl:grid-cols-7"
		>
			{categories.map((category) => {
				const Icon = category.icon;
				return (
					<button
						type="button"
						key={category.name}
						className="flex cursor-pointer flex-col gap-3 rounded-xl border bg-card p-4 text-left hover:bg-muted/60"
					>
						<span className="grid size-8 place-items-center rounded-md bg-brand-soft text-brand">
							<Icon className="size-4" aria-hidden />
						</span>
						<span>
							<span className="block text-sm font-semibold">
								{category.name}
							</span>
							<span className="text-xs text-muted-foreground tabular-nums">
								{category.count} aspirasi
							</span>
						</span>
					</button>
				);
			})}
		</nav>
	);
}
