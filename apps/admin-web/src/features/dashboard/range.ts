const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function parseMonth(value: unknown): string | undefined {
	return typeof value === "string" && MONTH_PATTERN.test(value)
		? value
		: undefined;
}

export function currentMonth() {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Jakarta",
		year: "numeric",
		month: "2-digit",
	}).format(new Date());
}

export function monthRange(month: string) {
	const [year, value] = month.split("-").map(Number);
	const nextYear = value === 12 ? year + 1 : year;
	const nextMonth = value === 12 ? 1 : value + 1;
	return {
		from: `${month}-01T00:00:00+07:00`,
		to: `${nextYear}-${String(nextMonth).padStart(2, "0")}-01T00:00:00+07:00`,
	};
}
