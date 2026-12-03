export type DashboardOverview = {
	totalAspirations: number;
	publishedAspirations: number;
	totalTopics: number;
};

export type DashboardStatus = {
	label: "accepted" | "under_review" | "in_progress" | "completed" | "rejected";
	count: number;
};

export type DashboardRecent = {
	id: string;
	title: string;
	category: { id: string; name: string; slug: string };
	authorName: string | null;
	isAnonymous: boolean;
	handlingStatus: DashboardStatus["label"];
	createdAt: string;
};

export type DashboardTopic = {
	id: string;
	label: string;
	aspirationCount: number;
};

export type DashboardActivity = {
	id: string;
	aspirationId: string;
	title: string;
	handlingStatus: DashboardStatus["label"] | null;
	actorName: string | null;
	createdAt: string;
};

export type DashboardRange = {
	from: string;
	to: string;
};

export type DashboardData = {
	overview: DashboardOverview;
	statuses: DashboardStatus[];
	recent: DashboardRecent[];
	topics: DashboardTopic[];
	activity: DashboardActivity[];
};
