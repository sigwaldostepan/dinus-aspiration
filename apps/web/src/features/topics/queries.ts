import { queryOptions } from "@tanstack/react-query";
import { unwrap } from "#/lib/api";
import { getTopicDetail, getTopTopics } from "./api";
import type { TopicPeriodType } from "./types";

export const topicKeys = {
	all: ["topics"] as const,
};

export function topicListQuery(period: TopicPeriodType, date?: string) {
	return queryOptions({
		queryKey: [...topicKeys.all, "list", period, date ?? null],
		queryFn: () => unwrap(getTopTopics(period, date)),
	});
}

export function topicDetailQuery(
	id: string,
	period: TopicPeriodType,
	date?: string,
) {
	return queryOptions({
		queryKey: [...topicKeys.all, "detail", id, period, date ?? null],
		queryFn: () => unwrap(getTopicDetail(id, period, date)),
	});
}
