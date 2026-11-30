export type AdminCategory = {
	id: string;
	name: string;
	slug: string;
	description: string;
	sortOrder: number;
	active: boolean;
	aspirationCount: number;
	updatedAt: string;
};

export type CategoryInput = {
	name: string;
	description?: string;
};
