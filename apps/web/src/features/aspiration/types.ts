export type AspirationCategory = {
	id: string;
	name: string;
	slug: string;
};

export type AspirationAttachment = {
	id: string;
	name: string;
	type: string;
	size: number;
};

export type Aspiration = {
	id: string;
	title: string;
	description: string;
	isAnonymous: boolean;
	category: AspirationCategory;
	moderationStatus: string;
	handlingStatus: string | null;
	rejectionReason: string | null;
	attachments: AspirationAttachment[];
	createdAt: string;
};

export type MyAspiration = Aspiration & {
	voteCount: number;
	commentCount: number;
};

export type AspirationDetail = {
	id: string;
	title: string;
	description: string;
	category: AspirationCategory;
	author: { name: string | null; isAdmin: boolean };
	isAnonymous: boolean;
	handlingStatus: string | null;
	officialResponse: string | null;
	officialResponseAt: string | null;
	publishedAt: string | null;
	attachments: (AspirationAttachment & { url: string })[];
	voteCount: number;
	supportedByMe: boolean;
	commentCount: number;
	timeline: TimelineStep[];
	createdAt: string;
};

export type PublishedAspirationCard = {
	id: string;
	title: string;
	description: string;
	category: AspirationCategory;
	author: { name: string | null };
	isAnonymous: boolean;
	handlingStatus: string | null;
	publishedAt: string | null;
	voteCount: number;
	commentCount: number;
};

export type PublishedList = {
	items: PublishedAspirationCard[];
	categories: { id: string; name: string; total: number }[];
	total: number;
	page: number;
	pageSize: number;
};

export type SearchSort = "newest" | "most_supported" | "most_discussed";

export type SearchHandling =
	| "none"
	| "accepted"
	| "under_review"
	| "in_progress"
	| "completed";

export type SearchParams = {
	q?: string;
	categoryId?: string[];
	handling?: SearchHandling[];
	sort?: SearchSort;
	page?: number;
};

export type TimelineStep = {
	handlingStatus: string | null;
	officialResponse: string | null;
	createdAt: string;
};

export type AspirationComment = {
	id: string;
	parentId: string | null;
	body: string;
	author: { name: string | null; isAdmin: boolean };
	likeCount: number;
	likedByMe: boolean;
	createdAt: string;
};

export type CreateAspirationInput = {
	title: string;
	description: string;
	categoryId: string;
	isAnonymous: boolean;
	attachments: { name: string; type: string; size: number }[];
	declaration: true;
};
