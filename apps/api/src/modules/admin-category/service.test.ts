import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import { AdminCategoryRepository } from "./repository";
import { AdminCategoryService } from "./service";

afterEach(() => {
	mock.restore();
});

const CATEGORY_ID = "22222222-2222-4222-8222-222222222222";
const TARGET_ID = "33333333-3333-4333-8333-333333333333";

const row = (overrides: Record<string, unknown> = {}) => ({
	id: CATEGORY_ID,
	name: "Fasilitas",
	slug: "fasilitas",
	description: "Sarana kampus",
	sortOrder: 1,
	active: true,
	aspirationCount: 4,
	updatedAt: new Date("2026-01-01T00:00:00.000Z"),
	...overrides,
});

describe("AdminCategoryService.list", () => {
	test("returns categories with updatedAt as an ISO string", async () => {
		spyOn(AdminCategoryRepository, "list").mockResolvedValue([row()] as never);

		const result = await AdminCategoryService.list();

		expect(result).toEqual([{ ...row(), updatedAt: "2026-01-01T00:00:00.000Z" }]);
	});
});

describe("AdminCategoryService.create", () => {
	test("trims the name, builds a slug, and uses the next sort order", async () => {
		spyOn(AdminCategoryRepository, "findBySlug").mockResolvedValue(undefined as never);
		spyOn(AdminCategoryRepository, "nextSortOrder").mockResolvedValue(6);
		const create = spyOn(AdminCategoryRepository, "create").mockResolvedValue({ id: CATEGORY_ID });
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(row({ name: "Sarana Kelas", slug: "sarana-kelas", sortOrder: 6 }) as never);

		await AdminCategoryService.create({ name: "  Sarana Kelas  ", description: "  Kelas  " });

		expect(create).toHaveBeenCalledWith({
			name: "Sarana Kelas",
			slug: "sarana-kelas",
			description: "Kelas",
			sortOrder: 6,
		});
	});

	test("defaults the description to an empty string", async () => {
		spyOn(AdminCategoryRepository, "findBySlug").mockResolvedValue(undefined as never);
		spyOn(AdminCategoryRepository, "nextSortOrder").mockResolvedValue(1);
		const create = spyOn(AdminCategoryRepository, "create").mockResolvedValue({ id: CATEGORY_ID });
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(row() as never);

		await AdminCategoryService.create({ name: "Fasilitas" });

		expect(create).toHaveBeenCalledWith(expect.objectContaining({ description: "" }));
	});

	test("strips accents and punctuation when building the slug", async () => {
		spyOn(AdminCategoryRepository, "findBySlug").mockResolvedValue(undefined as never);
		spyOn(AdminCategoryRepository, "nextSortOrder").mockResolvedValue(1);
		const create = spyOn(AdminCategoryRepository, "create").mockResolvedValue({ id: CATEGORY_ID });
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(row() as never);

		await AdminCategoryService.create({ name: "  Kantin & Café!! " });

		expect(create).toHaveBeenCalledWith(expect.objectContaining({ slug: "kantin-cafe" }));
	});

	test("throws 422 when the name has no letters or digits to make a slug", async () => {
		const findBySlug = spyOn(AdminCategoryRepository, "findBySlug");

		await expect(AdminCategoryService.create({ name: "!!!" })).rejects.toMatchObject({
			code: 422,
			response: { message: "Nama kategori tidak valid." },
		});
		expect(findBySlug).not.toHaveBeenCalled();
	});

	test("throws 409 when the slug is already taken", async () => {
		spyOn(AdminCategoryRepository, "findBySlug").mockResolvedValue({ id: CATEGORY_ID });
		const create = spyOn(AdminCategoryRepository, "create");

		await expect(AdminCategoryService.create({ name: "Fasilitas" })).rejects.toMatchObject({
			code: 409,
		});
		expect(create).not.toHaveBeenCalled();
	});
});

describe("AdminCategoryService.update", () => {
	test("updates only the fields that were given, trimmed, and returns the fresh row", async () => {
		spyOn(AdminCategoryRepository, "findById")
			.mockResolvedValueOnce(row() as never)
			.mockResolvedValueOnce(row({ name: "Sarana" }) as never);
		const update = spyOn(AdminCategoryRepository, "update").mockResolvedValue();

		const result = await AdminCategoryService.update(CATEGORY_ID, { name: " Sarana " });

		expect(update).toHaveBeenCalledWith(CATEGORY_ID, { name: "Sarana" });
		expect(result).toMatchObject({ name: "Sarana", updatedAt: "2026-01-01T00:00:00.000Z" });
	});

	test("does not touch the database when nothing changes", async () => {
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(row() as never);
		const update = spyOn(AdminCategoryRepository, "update");

		const result = await AdminCategoryService.update(CATEGORY_ID, {});

		expect(update).not.toHaveBeenCalled();
		expect(result).toMatchObject({ name: "Fasilitas" });
	});

	test("throws 404 when the category does not exist", async () => {
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(null as never);

		await expect(
			AdminCategoryService.update(CATEGORY_ID, { name: "Baru" }),
		).rejects.toMatchObject({ code: 404 });
	});
});

describe("AdminCategoryService.setActive", () => {
	test("sets the flag on an existing category", async () => {
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(row() as never);
		const setActive = spyOn(AdminCategoryRepository, "setActive").mockResolvedValue();

		await AdminCategoryService.setActive(CATEGORY_ID, false);

		expect(setActive).toHaveBeenCalledWith(CATEGORY_ID, false);
	});

	test("throws 404 when the category does not exist", async () => {
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(null as never);
		const setActive = spyOn(AdminCategoryRepository, "setActive");

		await expect(AdminCategoryService.setActive(CATEGORY_ID, false)).rejects.toMatchObject({
			code: 404,
		});
		expect(setActive).not.toHaveBeenCalled();
	});
});

describe("AdminCategoryService.remove", () => {
	test("deletes an unused category", async () => {
		spyOn(AdminCategoryRepository, "deleteIfUnused").mockResolvedValue(true);
		const findById = spyOn(AdminCategoryRepository, "findById");

		await AdminCategoryService.remove(CATEGORY_ID);

		expect(findById).not.toHaveBeenCalled();
	});

	test("throws 409 when the category still has aspirations", async () => {
		spyOn(AdminCategoryRepository, "deleteIfUnused").mockResolvedValue(false);
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(row() as never);

		await expect(AdminCategoryService.remove(CATEGORY_ID)).rejects.toMatchObject({
			code: 409,
			response: {
				message: "Kategori masih memiliki aspirasi. Gabungkan terlebih dahulu.",
			},
		});
	});

	test("throws 404 when the category does not exist", async () => {
		spyOn(AdminCategoryRepository, "deleteIfUnused").mockResolvedValue(false);
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(null as never);

		await expect(AdminCategoryService.remove(CATEGORY_ID)).rejects.toMatchObject({
			code: 404,
		});
	});
});

describe("AdminCategoryService.merge", () => {
	test("moves aspirations from source to target and returns the moved count", async () => {
		spyOn(AdminCategoryRepository, "findById").mockResolvedValue(row() as never);
		const merge = spyOn(AdminCategoryRepository, "merge").mockResolvedValue(6);

		const result = await AdminCategoryService.merge(CATEGORY_ID, TARGET_ID);

		expect(merge).toHaveBeenCalledWith(CATEGORY_ID, TARGET_ID);
		expect(result).toEqual({ moved: 6 });
	});

	test("throws 422 when source and target are the same category", async () => {
		const findById = spyOn(AdminCategoryRepository, "findById");

		await expect(AdminCategoryService.merge(CATEGORY_ID, CATEGORY_ID)).rejects.toMatchObject({
			code: 422,
			response: { message: "Kategori sumber dan tujuan tidak boleh sama." },
		});
		expect(findById).not.toHaveBeenCalled();
	});

	test("throws 404 when either category is missing and does not merge", async () => {
		spyOn(AdminCategoryRepository, "findById")
			.mockResolvedValueOnce(row() as never)
			.mockResolvedValueOnce(null as never);
		const merge = spyOn(AdminCategoryRepository, "merge");

		await expect(AdminCategoryService.merge(CATEGORY_ID, TARGET_ID)).rejects.toMatchObject({
			code: 404,
		});
		expect(merge).not.toHaveBeenCalled();
	});
});
