export type TopicPeriodType = "week" | "month";

export type TopicPeriod = {
	type: TopicPeriodType;
	start: string;
	end: string;
};

export type TopicSummaryItem = {
	id: string;
	label: string;
	keywords: string[] | null;
	aspirationCount: number;
	rank: number;
};

export type TopicListItem = TopicSummaryItem & {
	trend: number | null;
};

export type TopicList = {
	period: TopicPeriod;
	trend: number | null;
	summary: {
		analyzedCount: number;
		topicCount: number;
		dominantKeywordCount: number;
		updatedAt: string | null;
	};
	items: TopicListItem[];
	previous: {
		period: TopicPeriod;
		items: TopicSummaryItem[];
	};
};

export type TopicAspiration = {
	id: string;
	title: string;
	publishedAt: string;
	supportCount: number;
};

export type TopicDetail = {
	id: string;
	label: string;
	description: string | null;
	keywords: string[] | null;
	period: TopicPeriod;
	stats: {
		aspirationCount: number;
		totalSupport: number;
	};
	aspirations: TopicAspiration[];
};
