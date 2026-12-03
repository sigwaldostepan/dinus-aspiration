import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import { eq } from "drizzle-orm";
import { db } from "../../src/infra/database/database";
import { aspirationCategories, aspirations } from "../../src/infra/database/schema";
import { adminCategory } from "../../src/modules/admin-category";
import {
	adminCookieFor,
	cleanupRun,
	createUser,
	RUN_ID,
	SETUP_TIMEOUT_MS,
	webCookieFor,
} from "../support/db";

const app = new Elysia().use(adminCategory);
const MISSING_ID = "00000000-0000-4000-8000-000000000000";

let adminCookie: string;
let webUserCookie: string;
let userId: string;

function request(method: string, path: string, body?: unknown, c?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method,
			headers: {
				"content-type": "application/json",
				...(c ? { cookie: c } : {}),
			},
			body: body === undefined ? undefined : JSON.stringify(body),
		}),
	);
}

beforeAll(async () => {
	const adminId = await createUser("adm-cat-admin", "admin");
	userId = await createUser("adm-cat-user");
	adminCookie = await adminCookieFor(adminId);
	webUserCookie = await webCookieFor(userId);
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("admin category access", () => {
	test("rejects requests without a session", async () => {
		const res = await request("GET", "/admin/categories");
		expect(res.status).toBe(401);
	});

	test("rejects a web session", async () => {
		const res = await request("GET", "/admin/categories", undefined, webUserCookie);
		expect(res.status).toBe(401);
	});
});

describe("POST /admin/categories", () => {
	test("creates an active category with a slug from its name", async () => {
		const res = await request(
			"POST",
			"/admin/categories",
			{ name: `Fasilitas ${RUN_ID}`, description: "Sarana kampus" },
			adminCookie,
		);

		expect(res.status).toBe(201);
		const body = (await res.json()) as { slug: string; active: boolean };
		expect(body.active).toBe(true);
		expect(body.slug).toBe(`fasilitas-${RUN_ID}`.toLowerCase());
	});

	test("returns 409 for a duplicate name", async () => {
		const res = await request(
			"POST",
			"/admin/categories",
			{ name: `Fasilitas ${RUN_ID}` },
			adminCookie,
		);
		expect(res.status).toBe(409);
	});

	test("returns 422 when the name has no letters or digits", async () => {
		const res = await request("POST", "/admin/categories", { name: "!!!" }, adminCookie);
		expect(res.status).toBe(422);
	});
});

describe("PATCH /admin/categories/:id", () => {
	test("updates the name and description", async () => {
		const created = await request(
			"POST",
			"/admin/categories",
			{ name: `Edit ${RUN_ID}` },
			adminCookie,
		);
		const id = ((await created.json()) as { id: string }).id;

		const res = await request(
			"PATCH",
			`/admin/categories/${id}`,
			{ name: `Diubah ${RUN_ID}`, description: "baru" },
			adminCookie,
		);

		expect(res.status).toBe(200);
		expect(await res.json()).toMatchObject({ name: `Diubah ${RUN_ID}`, description: "baru" });
	});

	test("returns 404 for an unknown category", async () => {
		const res = await request(
			"PATCH",
			`/admin/categories/${MISSING_ID}`,
			{ description: "baru" },
			adminCookie,
		);
		expect(res.status).toBe(404);
	});
});

describe("PATCH /admin/categories/:id/active", () => {
	test("deactivates and reactivates a category", async () => {
		const created = await request(
			"POST",
			"/admin/categories",
			{ name: `Toggle ${RUN_ID}` },
			adminCookie,
		);
		const id = ((await created.json()) as { id: string }).id;

		const off = await request(
			"PATCH",
			`/admin/categories/${id}/active`,
			{ active: false },
			adminCookie,
		);
		expect(off.status).toBe(204);

		const [row] = await db
			.select({ active: aspirationCategories.active })
			.from(aspirationCategories)
			.where(eq(aspirationCategories.id, id));
		expect(row.active).toBe(false);

		const on = await request(
			"PATCH",
			`/admin/categories/${id}/active`,
			{ active: true },
			adminCookie,
		);
		expect(on.status).toBe(204);
	});
});

describe("DELETE /admin/categories/:id", () => {
	test("deletes an unused category", async () => {
		const created = await request(
			"POST",
			"/admin/categories",
			{ name: `Hapus ${RUN_ID}` },
			adminCookie,
		);
		const id = ((await created.json()) as { id: string }).id;

		const res = await request("DELETE", `/admin/categories/${id}`, undefined, adminCookie);
		expect(res.status).toBe(204);
	});

	test("returns 409 when the category still has aspirations", async () => {
		const created = await request(
			"POST",
			"/admin/categories",
			{ name: `Terpakai ${RUN_ID}` },
			adminCookie,
		);
		const id = ((await created.json()) as { id: string }).id;
		await db.insert(aspirations).values({
			userId,
			categoryId: id,
			title: "Terpakai",
			description: "Masih dipakai.",
		});

		const res = await request("DELETE", `/admin/categories/${id}`, undefined, adminCookie);
		expect(res.status).toBe(409);
	});
});

describe("POST /admin/categories/:id/merge", () => {
	test("moves aspirations into the target and removes the source", async () => {
		const source = await request(
			"POST",
			"/admin/categories",
			{ name: `Sumber ${RUN_ID}` },
			adminCookie,
		);
		const target = await request(
			"POST",
			"/admin/categories",
			{ name: `Tujuan ${RUN_ID}` },
			adminCookie,
		);
		const sourceId = ((await source.json()) as { id: string }).id;
		const targetId = ((await target.json()) as { id: string }).id;

		await db.insert(aspirations).values({
			userId,
			categoryId: sourceId,
			title: "Pindah",
			description: "Akan dipindah.",
		});

		const res = await request(
			"POST",
			`/admin/categories/${sourceId}/merge`,
			{ targetId },
			adminCookie,
		);

		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ moved: 1 });

		const [gone] = await db
			.select({ id: aspirationCategories.id })
			.from(aspirationCategories)
			.where(eq(aspirationCategories.id, sourceId));
		expect(gone).toBeUndefined();
	});

	test("returns 422 when merging a category into itself", async () => {
		const created = await request(
			"POST",
			"/admin/categories",
			{ name: `Self ${RUN_ID}` },
			adminCookie,
		);
		const id = ((await created.json()) as { id: string }).id;

		const res = await request(
			"POST",
			`/admin/categories/${id}/merge`,
			{ targetId: id },
			adminCookie,
		);
		expect(res.status).toBe(422);
	});
});
