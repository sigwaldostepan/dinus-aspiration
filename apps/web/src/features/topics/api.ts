import { api } from "#/lib/api";
import type { TopicDetail, TopicList, TopicPeriodType } from "./types";

export function getTopTopics(period: TopicPeriodType, date?: string) {
	const query = new URLSearchParams({ period });
	if (date) query.set("date", date);
	return api<TopicList>(`/topics?${query.toString()}`);
}

export function getTopicDetail(
	id: string,
	period: TopicPeriodType,
	date?: string,
) {
	const query = new URLSearchParams({ period });
	if (date) query.set("date", date);
	return api<TopicDetail>(`/topics/${id}?${query.toString()}`);
}
