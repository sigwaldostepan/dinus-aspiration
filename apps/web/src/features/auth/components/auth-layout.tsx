import type { ReactNode } from "react";

export function AuthLayout({
	title,
	description,
	children,
}: {
	title: string;
	description: string;
	children: ReactNode;
}) {
	return (
		<main className="grid min-h-screen lg:grid-cols-2">
			<section className="hidden flex-col justify-between bg-brand p-12 text-white lg:flex">
				<div className="flex items-center gap-3">
					<img
						src="/logo-dinus.webp"
						alt=""
						className="size-10 rounded-lg bg-white object-contain p-1"
					/>
					<div>
						<p className="font-heading font-semibold">Dinus Aspiration</p>
						<p className="text-xs text-white/70">Universitas Dian Nuswantoro</p>
					</div>
				</div>

				<div className="max-w-md">
					<h1 className="mt-6 font-heading text-4xl font-bold leading-tight">
						Suara mahasiswa, arah perubahan kampus.
					</h1>
					<p className="mt-4 text-white/80">
						Sampaikan aspirasi, ikuti perkembangannya, dan lihat bagaimana pihak
						kampus menindaklanjuti setiap masukan secara terbuka.
					</p>
				</div>

				<p className="text-xs text-white/60">
					© 2025 Universitas Dian Nuswantoro
				</p>
			</section>

			<section className="flex items-center justify-center p-6">
				<div className="w-full max-w-sm">
					<h2 className="font-heading text-3xl font-bold">{title}</h2>
					<p className="mt-2 text-sm text-muted-foreground">{description}</p>

					{children}
				</div>
			</section>
		</main>
	);
}
