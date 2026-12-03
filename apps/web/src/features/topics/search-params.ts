import type { TopicPeriodType } from "./types";

export type TopicSearch = {
	period: TopicPeriodType;
	date?: string;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function validateTopicSearch(
	search: Record<string, unknown>,
): TopicSearch {
	const period = search.period === "month" ? "month" : "week";
	const date =
		typeof search.date === "string" && DATE_PATTERN.test(search.date)
			? search.date
			: undefined;
	return { period, date };
}
