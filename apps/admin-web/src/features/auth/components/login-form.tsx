import { Button } from "@dinus-aspiration/ui/components/button";
import { FieldError } from "@dinus-aspiration/ui/components/field";
import { Input } from "@dinus-aspiration/ui/components/input";
import { Label } from "@dinus-aspiration/ui/components/label";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { ApiError } from "#/lib/api";
import { useLoginMutation } from "../mutations";

export function LoginForm() {
	const router = useRouter();
	const loginMutation = useLoginMutation();
	// Server rejection is not a validation rule, so it stays out of the form error map.
	const [error, setError] = useState<string | null>(null);
	const form = useForm({
		defaultValues: { email: "", password: "", remember: true },
		validationLogic: revalidateLogic(),
		onSubmit: async ({ value }) => {
			setError(null);
			try {
				await loginMutation.mutateAsync(value);
			} catch (caught) {
				if (caught instanceof ApiError) setError(caught.message);
				else throw caught;
				return;
			}

			await router.invalidate();
		},
	});

	return (
		<main className="grid min-h-screen lg:grid-cols-2">
			<section className="hidden flex-col justify-between bg-brand p-12 text-white lg:flex">
				<div className="flex items-center gap-3">
					<img
						src="/logo-dinus.webp"
						alt=""
						className="size-10 rounded-lg object-contain p-1"
					/>
					<div>
						<p className="font-heading font-semibold">Dinus Aspiration</p>
						<p className="text-xs text-white/70">Universitas Dian Nuswantoro</p>
					</div>
				</div>

				<div className="max-w-md">
					<h1 className="mt-6 font-heading text-4xl font-bold leading-tight">
						Kelola aspirasi kampus dengan jelas.
					</h1>
					<p className="mt-4 text-white/80">
						Periksa aspirasi yang masuk, berikan tanggapan resmi, dan pantau
						perkembangan penanganannya.
					</p>
				</div>

				<p className="text-xs text-white/60">
					© 2025 Universitas Dian Nuswantoro
				</p>
			</section>

			<section className="flex items-center justify-center p-6">
				<div className="w-full max-w-sm">
					<h2 className="font-heading text-3xl font-bold">
						Masuk ke akun pengelola
					</h2>
					<p className="mt-2 text-sm text-muted-foreground">
						Gunakan akun Pihak Kampus untuk mengelola Dinus Aspiration.
					</p>

					<form
						className="mt-8 space-y-4"
						noValidate
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void form.handleSubmit();
						}}
					>
						<form.Field
							name="email"
							validators={{
								onDynamic: ({ value }) =>
									!value
										? "Email wajib diisi."
										: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
											? "Format email tidak valid."
											: undefined,
							}}
						>
							{(field) => (
								<div className="space-y-2">
									<Label htmlFor={field.name}>Email</Label>
									<Input
										id={field.name}
										name={field.name}
										type="email"
										autoComplete="email"
										value={field.state.value}
										onChange={(event) => field.handleChange(event.target.value)}
										onBlur={field.handleBlur}
										aria-invalid={!field.state.meta.isValid}
										placeholder="nama@dinus.ac.id"
									/>
									<FieldError
										errors={field.state.meta.errors.map((message) => ({
											message,
										}))}
									/>
								</div>
							)}
						</form.Field>

						<form.Field
							name="password"
							validators={{
								onDynamic: ({ value }) =>
									!value ? "Kata sandi wajib diisi." : undefined,
							}}
						>
							{(field) => (
								<div className="space-y-2">
									<Label htmlFor={field.name}>Kata sandi</Label>
									<Input
										id={field.name}
										name={field.name}
										type="password"
										placeholder="********"
										autoComplete="current-password"
										value={field.state.value}
										onChange={(event) => field.handleChange(event.target.value)}
										onBlur={field.handleBlur}
										aria-invalid={!field.state.meta.isValid}
									/>
									<FieldError
										errors={field.state.meta.errors.map((message) => ({
											message,
										}))}
									/>
								</div>
							)}
						</form.Field>

						<form.Field name="remember">
							{(field) => (
								<label className="flex items-center gap-2 text-sm">
									<input
										type="checkbox"
										checked={field.state.value}
										onChange={(event) =>
											field.handleChange(event.target.checked)
										}
										className="size-4 rounded border-input accent-brand"
									/>
									Ingat saya
								</label>
							)}
						</form.Field>

						{error && (
							<p role="alert" className="text-sm text-destructive">
								{error}
							</p>
						)}

						<form.Subscribe selector={(state) => state.isSubmitting}>
							{(isSubmitting) => (
								<Button
									type="submit"
									className="w-full"
									disabled={isSubmitting}
								>
									{isSubmitting ? "Memproses..." : "Masuk"}
								</Button>
							)}
						</form.Subscribe>
					</form>

					<p className="mt-6 text-sm text-muted-foreground">
						Akun pengelola dibuat oleh administrator sistem.
					</p>
				</div>
			</section>
		</main>
	);
}
