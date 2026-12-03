import { Button } from "@dinus-aspiration/ui/components/button";
import { FieldError } from "@dinus-aspiration/ui/components/field";
import { Input } from "@dinus-aspiration/ui/components/input";
import { Label } from "@dinus-aspiration/ui/components/label";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { ApiError } from "#/lib/api";
import { useLoginMutation } from "../mutations";
import { AuthLayout } from "./auth-layout";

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
		<AuthLayout
			title="Masuk ke akun UDINUS"
			description="Gunakan akun kampus Anda untuk mengakses Dinus Aspiration."
		>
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
								onChange={(event) => field.handleChange(event.target.checked)}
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
						<Button type="submit" className="w-full" disabled={isSubmitting}>
							{isSubmitting ? "Memproses..." : "Masuk"}
						</Button>
					)}
				</form.Subscribe>
			</form>

			<p className="mt-6 text-sm text-muted-foreground">
				Belum memiliki akun?{" "}
				<Link to="/register" className="font-medium text-brand underline">
					Daftar sekarang
				</Link>
			</p>
		</AuthLayout>
	);
}
