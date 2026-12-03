export type ResponseTab =
	| "all"
	| "unanswered"
	| "under_review"
	| "in_progress"
	| "completed";

export type HandlingStatus =
	| "accepted"
	| "under_review"
	| "in_progress"
	| "completed";

export type ResponseItem = {
	id: string;
	title: string;
	category: { id: string; name: string; slug: string };
	authorName: string | null;
	isAnonymous: boolean;
	handlingStatus: HandlingStatus | null;
	officialResponseAt: string | null;
	publishedAt: string | null;
	createdAt: string;
	updatedAt: string;
	supportCount: number;
	commentCount: number;
};

export type ResponseCounts = Record<ResponseTab, number>;

export type ResponseList = {
	items: ResponseItem[];
	categories: { id: string; name: string }[];
	total: number;
	page: number;
	pageSize: number;
	counts: ResponseCounts;
};

export type ResponseSummary = {
	pendingCount: number;
	oldestPendingAt: string | null;
	averageResponseDays: number | null;
	publishedCount: number;
	statusCounts: {
		under_review: number;
		in_progress: number;
		completed: number;
	};
};

export type ResponseActivity = {
	id: string;
	aspirationId: string;
	aspirationTitle: string;
	handlingStatus: HandlingStatus | null;
	officialResponse: string | null;
	actorName: string | null;
	createdAt: string;
};

export type ResponseFilters = {
	q?: string;
	categoryId?: string;
	tab?: ResponseTab;
	sort?: "newest" | "oldest";
	page?: number;
	pageSize?: number;
};
