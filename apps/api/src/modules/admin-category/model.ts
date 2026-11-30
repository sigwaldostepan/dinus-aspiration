import { t, type UnwrapSchema } from "elysia";

const name = t.String({ minLength: 1, maxLength: 80, pattern: "\\S" });
const description = t.String({ maxLength: 300 });

const category = t.Object({
	id: t.String(),
	name: t.String(),
	slug: t.String(),
	description: t.String(),
	sortOrder: t.Number(),
	active: t.Boolean(),
	aspirationCount: t.Number(),
	updatedAt: t.String(),
});

export const AdminCategoryModel = {
	category,
	list: t.Array(category),
	create: t.Object({
		name,
		description: t.Optional(description),
	}),
	update: t.Object({
		name: t.Optional(name),
		description: t.Optional(description),
	}),
	active: t.Object({ active: t.Boolean() }),
	merge: t.Object({ targetId: t.String({ format: "uuid" }) }),
	mergeResponse: t.Object({ moved: t.Number() }),
	idParams: t.Object({ id: t.String({ format: "uuid" }) }),
	message: t.Object({ message: t.String() }),
} as const;

export type AdminCategoryCreateInput = UnwrapSchema<
	typeof AdminCategoryModel.create
>;
export type AdminCategoryUpdateInput = UnwrapSchema<
	typeof AdminCategoryModel.update
>;
