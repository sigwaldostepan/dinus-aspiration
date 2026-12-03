export type DashboardAspiration = {
	id: string;
	title: string;
	category: { name: string };
	handlingStatus: string;
	rejectionReason: string | null;
	publishedAt: string | null;
	createdAt: string;
	voteCount: number;
	commentCount: number;
};

export type DashboardTopic = {
	id: string;
	label: string;
	aspirationCount: number;
};

export type DashboardData = {
	mine: DashboardAspiration[];
	topics: DashboardTopic[];
};
