import {
	afterEach,
	beforeEach,
	describe,
	expect,
	mock,
	spyOn,
	test,
} from "bun:test";
import { Elysia, status } from "elysia";
import { AuthService } from "../auth/service";
import { adminCategory } from "./index";
import { AdminCategoryService } from "./service";

const ADMIN_COOKIE = "dinus_aspiration_admin_session=token";
const CATEGORY_ID = "22222222-2222-4222-8222-222222222222";
const TARGET_ID = "33333333-3333-4333-8333-333333333333";
const admin = {
	id: "admin-1",
	name: "Admin",
	email: "admin@example.com",
	role: "admin" as const,
};
const category = {
	id: CATEGORY_ID,
	name: "Fasilitas",
	slug: "fasilitas",
	description: "Sarana kampus",
	sortOrder: 1,
	active: true,
	aspirationCount: 4,
	updatedAt: "2026-01-01T00:00:00.000Z",
};

const app = new Elysia().use(adminCategory);

function request(method: string, path: string, body?: unknown, cookie = ADMIN_COOKIE) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method,
			headers: {
				"content-type": "application/json",
				...(cookie ? { cookie } : {}),
			},
			body: body === undefined ? undefined : JSON.stringify(body),
		}),
	);
}

let resolve: ReturnType<typeof spyOn<typeof AuthService, "resolve">>;

beforeEach(() => {
	resolve = spyOn(AuthService, "resolve").mockImplementation(async (_app, token) =>
		token ? { user: admin, expiresAt: null, remember: true } : null,
	);
});

afterEach(() => {
	mock.restore();
});

describe("admin category access", () => {
	test("returns 401 when there is no admin session", async () => {
		const res = await request("GET", "/admin/categories", undefined, "");
		expect(res.status).toBe(401);
	});

	test("returns 403 when a non-admin user is signed in", async () => {
		resolve.mockResolvedValueOnce({
			user: { ...admin, role: "user" },
			expiresAt: null,
			remember: true,
		});
		const res = await request("GET", "/admin/categories");
		expect(res.status).toBe(403);
	});
});

describe("GET /admin/categories", () => {
	test("returns all categories", async () => {
		spyOn(AdminCategoryService, "list").mockResolvedValue([category]);
		const res = await request("GET", "/admin/categories");
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual([category]);
	});
});

describe("POST /admin/categories", () => {
	test("creates a category and returns 201", async () => {
		const create = spyOn(AdminCategoryService, "create").mockResolvedValue(category);

		const res = await request("POST", "/admin/categories", {
			name: "Fasilitas",
			description: "Sarana kampus",
		});

		expect(create).toHaveBeenCalledWith({
			name: "Fasilitas",
			description: "Sarana kampus",
		});
		expect(res.status).toBe(201);
		expect(await res.json()).toEqual(category);
	});

	test("rejects a blank name with 422 before calling the service", async () => {
		const create = spyOn(AdminCategoryService, "create");
		const res = await request("POST", "/admin/categories", { name: "   " });
		expect(res.status).toBe(422);
		expect(create).not.toHaveBeenCalled();
	});

	test("returns 409 when the name is already used", async () => {
		spyOn(AdminCategoryService, "create").mockImplementation(async () => {
			throw status(409, { message: "Nama kategori sudah digunakan." });
		});
		const res = await request("POST", "/admin/categories", { name: "Fasilitas" });
		expect(res.status).toBe(409);
	});
});

describe("PATCH /admin/categories/:id", () => {
	test("updates the category and returns it", async () => {
		const update = spyOn(AdminCategoryService, "update").mockResolvedValue({
			...category,
			name: "Sarana",
		});

		const res = await request("PATCH", `/admin/categories/${CATEGORY_ID}`, {
			name: "Sarana",
		});

		expect(update).toHaveBeenCalledWith(CATEGORY_ID, { name: "Sarana" });
		expect(res.status).toBe(200);
		expect(await res.json()).toMatchObject({ name: "Sarana" });
	});

	test("returns 404 when the category does not exist", async () => {
		spyOn(AdminCategoryService, "update").mockImplementation(async () => {
			throw status(404, { message: "Kategori tidak ditemukan." });
		});
		const res = await request("PATCH", `/admin/categories/${CATEGORY_ID}`, {
			description: "baru",
		});
		expect(res.status).toBe(404);
	});
});

describe("PATCH /admin/categories/:id/active", () => {
	test("sets the active flag and returns 204", async () => {
		const setActive = spyOn(AdminCategoryService, "setActive").mockResolvedValue();

		const res = await request("PATCH", `/admin/categories/${CATEGORY_ID}/active`, {
			active: false,
		});

		expect(setActive).toHaveBeenCalledWith(CATEGORY_ID, false);
		expect(res.status).toBe(204);
	});
});

describe("DELETE /admin/categories/:id", () => {
	test("deletes the category and returns 204", async () => {
		const remove = spyOn(AdminCategoryService, "remove").mockResolvedValue();

		const res = await request("DELETE", `/admin/categories/${CATEGORY_ID}`);

		expect(remove).toHaveBeenCalledWith(CATEGORY_ID);
		expect(res.status).toBe(204);
	});

	test("returns 409 when the category still has aspirations", async () => {
		spyOn(AdminCategoryService, "remove").mockImplementation(async () => {
			throw status(409, {
				message: "Kategori masih memiliki aspirasi. Gabungkan terlebih dahulu.",
			});
		});
		const res = await request("DELETE", `/admin/categories/${CATEGORY_ID}`);
		expect(res.status).toBe(409);
	});
});

describe("POST /admin/categories/:id/merge", () => {
	test("merges into the target and returns the moved count", async () => {
		const merge = spyOn(AdminCategoryService, "merge").mockResolvedValue({
			moved: 6,
		});

		const res = await request("POST", `/admin/categories/${CATEGORY_ID}/merge`, {
			targetId: TARGET_ID,
		});

		expect(merge).toHaveBeenCalledWith(CATEGORY_ID, TARGET_ID);
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ moved: 6 });
	});

	test("rejects a targetId that is not a uuid with 422", async () => {
		const merge = spyOn(AdminCategoryService, "merge");
		const res = await request("POST", `/admin/categories/${CATEGORY_ID}/merge`, {
			targetId: "bukan-uuid",
		});
		expect(res.status).toBe(422);
		expect(merge).not.toHaveBeenCalled();
	});

	test("returns 422 when merging a category into itself", async () => {
		spyOn(AdminCategoryService, "merge").mockImplementation(async () => {
			throw status(422, {
				message: "Kategori sumber dan tujuan tidak boleh sama.",
			});
		});
		const res = await request("POST", `/admin/categories/${CATEGORY_ID}/merge`, {
			targetId: CATEGORY_ID,
		});
		expect(res.status).toBe(422);
	});
});
