export type AnalyticsRange = {
	from?: string;
	to?: string;
};

export type AnalyticsOverview = {
	totalAspirations: number;
	publishedAspirations: number;
	totalTopics: number;
};

export type CategoryCount = {
	id: string;
	name: string;
	count: number;
};

export type StatusCount = {
	label: "accepted" | "under_review" | "in_progress" | "completed" | "rejected";
	count: number;
};

export type TopicResult = {
	id: string;
	label: string;
	description: string | null;
	aspirationCount: number;
};

export type FrequencyPoint = {
	date: string;
	submitted: number;
};
