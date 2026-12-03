const WIB_OFFSET_MS = 7 * 60 * 60_000;
const DAY_MS = 24 * 60 * 60_000;

export type TopicPeriod = "week" | "month";

export function resolvePeriod(period: TopicPeriod, date: string) {
	const [year, month, day] = date.split("-").map(Number);
	const local = Date.UTC(year, month - 1, day);

	if (period === "month") {
		const start = Date.UTC(year, month - 1, 1);
		const end = Date.UTC(year, month, 1);
		return toRange(start, end);
	}

	const weekday = (new Date(local).getUTCDay() + 6) % 7;
	const start = local - weekday * DAY_MS;
	return toRange(start, start + 7 * DAY_MS);
}

function toRange(startLocal: number, endLocal: number) {
	return {
		start: new Date(startLocal - WIB_OFFSET_MS),
		end: new Date(endLocal - WIB_OFFSET_MS),
	};
}
