import { and, asc, eq, max, notExists, sql } from "drizzle-orm";
import { db } from "../../infra/database/database";
import {
	aspirationCategories,
	aspirations,
} from "../../infra/database/schema";

const columns = {
	id: aspirationCategories.id,
	name: aspirationCategories.name,
	slug: aspirationCategories.slug,
	description: aspirationCategories.description,
	sortOrder: aspirationCategories.sortOrder,
	active: aspirationCategories.active,
	updatedAt: aspirationCategories.updatedAt,
	aspirationCount: sql<number>`count(${aspirations.id})::int`,
};

export abstract class AdminCategoryRepository {
	static list() {
		return db
			.select(columns)
			.from(aspirationCategories)
			.leftJoin(
				aspirations,
				eq(aspirations.categoryId, aspirationCategories.id),
			)
			.groupBy(aspirationCategories.id)
			.orderBy(
				asc(aspirationCategories.sortOrder),
				asc(aspirationCategories.name),
			);
	}

	static async findById(id: string) {
		const [row] = await db
			.select(columns)
			.from(aspirationCategories)
			.leftJoin(
				aspirations,
				eq(aspirations.categoryId, aspirationCategories.id),
			)
			.where(eq(aspirationCategories.id, id))
			.groupBy(aspirationCategories.id);
		return row ?? null;
	}

	static async findBySlug(slug: string) {
		const [row] = await db
			.select({ id: aspirationCategories.id })
			.from(aspirationCategories)
			.where(eq(aspirationCategories.slug, slug))
			.limit(1);
		return row ?? null;
	}

	static async nextSortOrder() {
		const [row] = await db
			.select({ value: max(aspirationCategories.sortOrder) })
			.from(aspirationCategories);
		return (row.value ?? 0) + 1;
	}

	static async create(values: {
		name: string;
		slug: string;
		description: string;
		sortOrder: number;
	}) {
		const [row] = await db
			.insert(aspirationCategories)
			.values(values)
			.returning({ id: aspirationCategories.id });
		return row;
	}

	static async update(
		id: string,
		values: { name?: string; description?: string },
	) {
		await db
			.update(aspirationCategories)
			.set({ ...values, updatedAt: new Date() })
			.where(eq(aspirationCategories.id, id));
	}

	static async setActive(id: string, active: boolean) {
		await db
			.update(aspirationCategories)
			.set({ active, updatedAt: new Date() })
			.where(eq(aspirationCategories.id, id));
	}

	static async deleteIfUnused(id: string) {
		const rows = await db
			.delete(aspirationCategories)
			.where(
				and(
					eq(aspirationCategories.id, id),
					notExists(
						db
							.select({ id: aspirations.id })
							.from(aspirations)
							.where(eq(aspirations.categoryId, id)),
					),
				),
			)
			.returning({ id: aspirationCategories.id });
		return rows.length > 0;
	}

	static merge(sourceId: string, targetId: string) {
		return db.transaction(async (tx) => {
			const moved = await tx
				.update(aspirations)
				.set({ categoryId: targetId, updatedAt: new Date() })
				.where(eq(aspirations.categoryId, sourceId))
				.returning({ id: aspirations.id });
			await tx
				.delete(aspirationCategories)
				.where(eq(aspirationCategories.id, sourceId));
			return moved.length;
		});
	}
}
