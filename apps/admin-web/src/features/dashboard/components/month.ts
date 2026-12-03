import { monthFormatter } from "../constants";

export function monthLabel(month: string) {
	const [year, value] = month.split("-").map(Number);
	return monthFormatter.format(new Date(Date.UTC(year, value - 1, 1)));
}

export function monthOptions(month: string) {
	const [year, value] = month.split("-").map(Number);
	return Array.from({ length: 12 }, (_, offset) => {
		const date = new Date(Date.UTC(year, value - 1 - offset, 1));
		const option = `${date.getUTCFullYear()}-${String(
			date.getUTCMonth() + 1,
		).padStart(2, "0")}`;
		return { value: option, label: monthFormatter.format(date) };
	});
}
