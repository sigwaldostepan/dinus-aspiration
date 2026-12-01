export type ModerationStatus = "pending_moderation" | "published" | "rejected";

export type HandlingStatus =
	| "accepted"
	| "under_review"
	| "in_progress"
	| "completed";

export type AspirationCategory = {
	id: string;
	name: string;
	slug: string;
};

export type AdminAspiration = {
	id: string;
	title: string;
	description: string;
	category: AspirationCategory;
	authorName: string | null;
	isAnonymous: boolean;
	moderationStatus: ModerationStatus;
	handlingStatus: HandlingStatus | null;
	rejectionReason: string | null;
	createdAt: string;
};

export type AspirationCounts = {
	all: number;
	pendingModeration: number;
	published: number;
	rejected: number;
};

export type AspirationList = {
	items: AdminAspiration[];
	categories: { id: string; name: string }[];
	total: number;
	page: number;
	pageSize: number;
	counts: AspirationCounts;
};

export type AspirationAttachment = {
	id: string;
	name: string;
	type: string;
	size: number;
	url: string;
};

export type AspirationDetail = AdminAspiration & {
	attachments: AspirationAttachment[];
	officialResponse: string | null;
	officialResponseAt: string | null;
};

export type AspirationFilters = {
	q?: string;
	categoryId?: string;
	moderation?: ModerationStatus;
	handling?: HandlingStatus;
	sort?: "newest" | "oldest";
	page?: number;
	pageSize?: number;
};
