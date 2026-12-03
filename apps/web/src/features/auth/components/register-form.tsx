import { Button } from "@dinus-aspiration/ui/components/button";
import { FieldError } from "@dinus-aspiration/ui/components/field";
import { Input } from "@dinus-aspiration/ui/components/input";
import { Label } from "@dinus-aspiration/ui/components/label";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { ApiError } from "#/lib/api";
import { useRegisterMutation } from "../mutations";
import { AuthLayout } from "./auth-layout";

export function RegisterForm() {
	const router = useRouter();
	const registerMutation = useRegisterMutation();
	// Server rejection is not a validation rule, so it stays out of the form error map.
	const [error, setError] = useState<string | null>(null);
	const form = useForm({
		defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
		validationLogic: revalidateLogic(),
		validators: {
			onDynamic: ({ value }) => ({
				fields: {
					name: !value.name.trim() ? "Nama wajib diisi." : undefined,
					email: !value.email
						? "Email wajib diisi."
						: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)
							? "Format email tidak valid."
							: undefined,
					password:
						value.password.length < 8
							? "Kata sandi minimal 8 karakter."
							: undefined,
					confirmPassword:
						value.confirmPassword !== value.password
							? "Konfirmasi kata sandi tidak cocok."
							: undefined,
				},
			}),
		},
		onSubmit: async ({ value }) => {
			setError(null);
			try {
				await registerMutation.mutateAsync(value);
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
			title="Buat akun baru"
			description="Daftar dengan email Anda untuk mengakses Dinus Aspiration."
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
				<form.Field name="name">
					{(field) => (
						<div className="space-y-2">
							<Label htmlFor={field.name}>Nama lengkap</Label>
							<Input
								id={field.name}
								name={field.name}
								autoComplete="name"
								value={field.state.value}
								onChange={(event) => field.handleChange(event.target.value)}
								onBlur={field.handleBlur}
								aria-invalid={!field.state.meta.isValid}
								placeholder="Nama sesuai identitas"
							/>
							<FieldError
								errors={field.state.meta.errors.map((message) => ({
									message,
								}))}
							/>
						</div>
					)}
				</form.Field>

				<form.Field name="email">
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
								placeholder="nama@email.com"
							/>
							<FieldError
								errors={field.state.meta.errors.map((message) => ({
									message,
								}))}
							/>
						</div>
					)}
				</form.Field>

				<form.Field name="password">
					{(field) => (
						<div className="space-y-2">
							<Label htmlFor={field.name}>Kata sandi</Label>
							<Input
								id={field.name}
								name={field.name}
								type="password"
								placeholder="Minimal 8 karakter"
								autoComplete="new-password"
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

				<form.Field name="confirmPassword">
					{(field) => (
						<div className="space-y-2">
							<Label htmlFor={field.name}>Ulangi kata sandi</Label>
							<Input
								id={field.name}
								name={field.name}
								type="password"
								placeholder="********"
								autoComplete="new-password"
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

				{error && (
					<p role="alert" className="text-sm text-destructive">
						{error}
					</p>
				)}

				<form.Subscribe selector={(state) => state.isSubmitting}>
					{(isSubmitting) => (
						<Button type="submit" className="w-full" disabled={isSubmitting}>
							{isSubmitting ? "Memproses..." : "Daftar"}
						</Button>
					)}
				</form.Subscribe>
			</form>

			<p className="mt-6 text-sm text-muted-foreground">
				Sudah memiliki akun?{" "}
				<Link to="/login" className="font-medium text-brand underline">
					Masuk
				</Link>
			</p>
		</AuthLayout>
	);
}
