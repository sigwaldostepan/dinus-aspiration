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

export type CreateAspirationInput = {
	title: string;
	description: string;
	categoryId: string;
	isAnonymous: boolean;
	attachments: { name: string; type: string; size: number }[];
	declaration: true;
};
