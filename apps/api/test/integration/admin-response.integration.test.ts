import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import { db } from "../../src/infra/database/database";
import { aspirations } from "../../src/infra/database/schema";
import { adminResponse } from "../../src/modules/admin-response";
import {
	adminCookieFor,
	cleanupRun,
	createCategory,
	createUser,
	SETUP_TIMEOUT_MS,
	webCookieFor,
} from "../support/db";

const app = new Elysia().use(adminResponse);

let adminCookie: string;
let webUserCookie: string;
let pendingId: string;

function request(method: string, path: string, c?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method,
			headers: c ? { cookie: c } : {},
		}),
	);
}

beforeAll(async () => {
	const adminId = await createUser("adm-resp-admin", "admin");
	const userId = await createUser("adm-resp-user");
	adminCookie = await adminCookieFor(adminId);
	webUserCookie = await webCookieFor(userId);
	const categoryId = await createCategory("adm-resp-cat");

	const [row] = await db
		.insert(aspirations)
		.values({
			userId,
			categoryId,
			title: "Menunggu jawaban",
			description: "Belum ada respons resmi.",
			publishedAt: new Date(),
		})
		.returning({ id: aspirations.id });
	pendingId = row.id;
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("admin response access", () => {
	test("rejects requests without a session", async () => {
		const res = await request("GET", "/admin/responses");
		expect(res.status).toBe(401);
	});

	test("rejects a web session", async () => {
		const res = await request("GET", "/admin/responses", webUserCookie);
		expect(res.status).toBe(401);
	});
});

describe("GET /admin/responses", () => {
	test("lists published aspirations with tab counts", async () => {
		const res = await request("GET", "/admin/responses", adminCookie);

		expect(res.status).toBe(200);
		const body = (await res.json()) as {
			items: { id: string }[];
			counts: { all: number; unanswered: number };
		};
		expect(body.items.map((item) => item.id)).toContain(pendingId);
		expect(body.counts.unanswered).toBeGreaterThan(0);
	});
});

describe("GET /admin/responses/summary", () => {
	test("returns the pending count and status breakdown", async () => {
		const res = await request("GET", "/admin/responses/summary", adminCookie);

		expect(res.status).toBe(200);
		const body = (await res.json()) as {
			pendingCount: number;
			publishedCount: number;
			statusCounts: Record<string, number>;
		};
		expect(body.pendingCount).toBeGreaterThan(0);
		expect(body.publishedCount).toBeGreaterThanOrEqual(body.pendingCount);
		expect(Object.keys(body.statusCounts)).toEqual(
			expect.arrayContaining(["under_review", "in_progress", "completed"]),
		);
	});
});

describe("GET /admin/responses/activity", () => {
	test("returns recent activity as an array", async () => {
		const res = await request("GET", "/admin/responses/activity?limit=3", adminCookie);

		expect(res.status).toBe(200);
		expect(Array.isArray(await res.json())).toBe(true);
	});
});
