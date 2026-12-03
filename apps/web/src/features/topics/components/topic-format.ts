import type { TopicPeriodType } from "../types";

export const dateFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	timeZone: "Asia/Jakarta",
});

export const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
	day: "2-digit",
	month: "short",
	year: "numeric",
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "Asia/Jakarta",
});

export function formatPeriod(
	start: string,
	end: string,
	type: TopicPeriodType,
) {
	if (type === "month") {
		return new Intl.DateTimeFormat("id-ID", {
			month: "long",
			year: "numeric",
			timeZone: "Asia/Jakarta",
		}).format(new Date(start));
	}
	const last = new Date(new Date(end).getTime() - 1);
	return `${dateFormatter.format(new Date(start))} – ${dateFormatter.format(last)}`;
}

export function formatTrend(value: number | null) {
	if (value === null) return null;
	return `${value > 0 ? "+" : ""}${value}%`;
}
