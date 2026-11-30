import { status } from "elysia";
import type {
	AdminCategoryCreateInput,
	AdminCategoryUpdateInput,
} from "./model";
import { AdminCategoryRepository } from "./repository";

const NOT_FOUND = { message: "Kategori tidak ditemukan." } as const;
const NAME_TAKEN = { message: "Nama kategori sudah digunakan." } as const;
const INVALID_NAME = { message: "Nama kategori tidak valid." } as const;
const IN_USE = {
	message: "Kategori masih memiliki aspirasi. Gabungkan terlebih dahulu.",
} as const;
const SAME_CATEGORY = {
	message: "Kategori sumber dan tujuan tidak boleh sama.",
} as const;

type CategoryRow = NonNullable<
	Awaited<ReturnType<typeof AdminCategoryRepository.findById>>
>;

function toCategory(row: CategoryRow) {
	return { ...row, updatedAt: row.updatedAt.toISOString() };
}

function slugify(value: string) {
	return value
		.normalize("NFKD")
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, "-")
		.replace(/^-+|-+$/g, "");
}

export abstract class AdminCategoryService {
	static async list() {
		const rows = await AdminCategoryRepository.list();
		return rows.map(toCategory);
	}

	static async create(input: AdminCategoryCreateInput) {
		const name = input.name.trim();
		const slug = slugify(name);
		if (!slug) throw status(422, INVALID_NAME);
		if (await AdminCategoryRepository.findBySlug(slug))
			throw status(409, NAME_TAKEN);

		const created = await AdminCategoryRepository.create({
			name,
			slug,
			description: input.description?.trim() ?? "",
			sortOrder: await AdminCategoryRepository.nextSortOrder(),
		});

		const row = await AdminCategoryRepository.findById(created.id);
		if (!row) throw status(404, NOT_FOUND);
		return toCategory(row);
	}

	static async update(id: string, input: AdminCategoryUpdateInput) {
		const existing = await AdminCategoryRepository.findById(id);
		if (!existing) throw status(404, NOT_FOUND);

		const values: { name?: string; description?: string } = {};
		if (input.name !== undefined) values.name = input.name.trim();
		if (input.description !== undefined)
			values.description = input.description.trim();

		if (Object.keys(values).length) {
			await AdminCategoryRepository.update(id, values);
			const row = await AdminCategoryRepository.findById(id);
			if (!row) throw status(404, NOT_FOUND);
			return toCategory(row);
		}

		return toCategory(existing);
	}

	static async setActive(id: string, active: boolean) {
		const existing = await AdminCategoryRepository.findById(id);
		if (!existing) throw status(404, NOT_FOUND);
		await AdminCategoryRepository.setActive(id, active);
	}

	static async remove(id: string) {
		if (await AdminCategoryRepository.deleteIfUnused(id)) return;
		if (await AdminCategoryRepository.findById(id)) throw status(409, IN_USE);
		throw status(404, NOT_FOUND);
	}

	static async merge(sourceId: string, targetId: string) {
		if (sourceId === targetId) throw status(422, SAME_CATEGORY);

		const [source, target] = await Promise.all([
			AdminCategoryRepository.findById(sourceId),
			AdminCategoryRepository.findById(targetId),
		]);
		if (!source || !target) throw status(404, NOT_FOUND);

		const moved = await AdminCategoryRepository.merge(sourceId, targetId);
		return { moved };
	}
}
