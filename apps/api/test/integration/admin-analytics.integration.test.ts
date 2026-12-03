import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import { db } from "../../src/infra/database/database";
import { aspirations } from "../../src/infra/database/schema";
import { adminAnalytics } from "../../src/modules/admin-analytics";
import {
	adminCookieFor,
	cleanupRun,
	createCategory,
	createUser,
	SETUP_TIMEOUT_MS,
	webCookieFor,
} from "../support/db";

const app = new Elysia().use(adminAnalytics);

let adminCookie: string;
let webUserCookie: string;
let userId: string;
let categoryId: string;

function request(path: string, c?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, { headers: c ? { cookie: c } : {} }),
	);
}

async function overviewTotals() {
	const res = await request("/admin/analytics/overview", adminCookie);
	return (await res.json()) as {
		totalAspirations: number;
		publishedAspirations: number;
	};
}

beforeAll(async () => {
	const adminId = await createUser("adm-ana-admin", "admin");
	userId = await createUser("adm-ana-user");
	adminCookie = await adminCookieFor(adminId);
	webUserCookie = await webCookieFor(userId);
	categoryId = await createCategory("adm-ana-cat");
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("admin analytics access", () => {
	test("rejects requests without a session", async () => {
		const res = await request("/admin/analytics/overview");
		expect(res.status).toBe(401);
	});

	test("rejects a web session", async () => {
		const res = await request("/admin/analytics/overview", webUserCookie);
		expect(res.status).toBe(401);
	});
});

describe("GET /admin/analytics/overview", () => {
	test("counts a newly published aspiration", async () => {
		const before = await overviewTotals();

		await db.insert(aspirations).values({
			userId,
			categoryId,
			title: "Analitik",
			description: "Untuk menghitung total.",
			publishedAt: new Date(),
		});

		const after = await overviewTotals();
		expect(after.totalAspirations - before.totalAspirations).toBe(1);
		expect(after.publishedAspirations - before.publishedAspirations).toBe(1);
	});
});

describe("GET /admin/analytics/categories and /statuses", () => {
	test("categories include the test category with a count", async () => {
		const res = await request("/admin/analytics/categories", adminCookie);

		expect(res.status).toBe(200);
		const rows = (await res.json()) as { id: string; count: number }[];
		const row = rows.find((item) => item.id === categoryId);
		expect(row?.count).toBeGreaterThanOrEqual(1);
	});

	test("statuses always returns every status label", async () => {
		const res = await request("/admin/analytics/statuses", adminCookie);

		const labels = ((await res.json()) as { label: string }[]).map((item) => item.label);
		expect(labels).toEqual([
			"accepted",
			"under_review",
			"in_progress",
			"completed",
			"rejected",
		]);
	});
});

describe("GET /admin/analytics/frequency", () => {
	test("returns an array of dated counts", async () => {
		const res = await request("/admin/analytics/frequency", adminCookie);

		expect(res.status).toBe(200);
		expect(Array.isArray(await res.json())).toBe(true);
	});
});

describe("GET /admin/analytics/activity", () => {
	test("respects the limit parameter", async () => {
		const res = await request("/admin/analytics/activity?limit=2", adminCookie);

		expect(res.status).toBe(200);
		expect(((await res.json()) as unknown[]).length).toBeLessThanOrEqual(2);
	});
});
