export function FieldError({ errors }: { errors: unknown[] }) {
	if (errors.length === 0) return null;
	return (
		<p role="alert" className="text-xs text-destructive">
			{String(errors[0])}
		</p>
	);
}
