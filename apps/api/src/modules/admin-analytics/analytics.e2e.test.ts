import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { count, inArray } from "drizzle-orm";
import { app } from "../../app";
import { db } from "../../infra/database/database";
import {
	aspirationCategories,
	aspirations,
	aspirationStatusHistory,
	sessions,
	users,
} from "../../infra/database/schema";
import { createToken, hashToken, ttlFor } from "../auth/token";

const PASSWORD = "correct-horse-battery";
const RUN_ID = crypto.randomUUID().slice(0, 8);
const emailFor = (label: string) => `e2e-analytics-${label}-${RUN_ID}@example.com`;

const ADMIN_COOKIE = "dinus_aspiration_admin_session";

let adminCookie: string;
let nonAdminCookie: string;
let adminUserId: string;
let regularUserId: string;
let categoryId: string;
let aspirationId: string;

async function request(path: string, cookie?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			headers: cookie ? { cookie } : {},
		}),
	);
}

function sessionCookie(res: Response, name: string) {
	const header = res.headers
		.getSetCookie()
		.find((c) => c.startsWith(`${name}=`));
	return header?.split(";")[0] ?? "";
}

beforeAll(async () => {
	const passwordHash = await Bun.password.hash(PASSWORD);
	const inserted = await db
		.insert(users)
		.values([
			{ email: emailFor("admin"), name: "E2E Admin", role: "admin", passwordHash },
			{ email: emailFor("user"), name: "E2E User", role: "user", passwordHash },
		])
		.returning({ id: users.id, role: users.role });

	adminUserId = inserted.find((row) => row.role === "admin")?.id ?? "";
	regularUserId = inserted.find((row) => row.role === "user")?.id ?? "";

	const loginRes = await app.handle(
		new Request("http://localhost/admin/auth/login", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({ email: emailFor("admin"), password: PASSWORD }),
		}),
	);
	adminCookie = sessionCookie(loginRes, ADMIN_COOKIE);

	const token = createToken();
	await db.insert(sessions).values({
		userId: regularUserId,
		app: "admin",
		tokenHash: hashToken(token),
		remember: false,
		expiresAt: new Date(Date.now() + ttlFor("admin")),
	});
	nonAdminCookie = `${ADMIN_COOKIE}=${token}`;

	const [category] = await db
		.insert(aspirationCategories)
		.values({ name: `Analytics ${RUN_ID}`, slug: `analytics-${RUN_ID}`, sortOrder: 92 })
		.returning({ id: aspirationCategories.id });
	categoryId = category.id;

	const [aspiration] = await db
		.insert(aspirations)
		.values({
			userId: regularUserId,
			categoryId,
			title: `Analytics ${RUN_ID}`,
			description: "Deskripsi",
			handlingStatus: "in_progress",
			publishedAt: new Date(),
		})
		.returning({ id: aspirations.id });
	aspirationId = aspiration.id;

	await db.insert(aspirationStatusHistory).values({
		aspirationId,
		handlingStatus: "in_progress",
		actorId: adminUserId,
	});
});

afterAll(async () => {
	await db.delete(aspirations).where(inArray(aspirations.categoryId, [categoryId]));
	await db
		.delete(aspirationCategories)
		.where(inArray(aspirationCategories.id, [categoryId]));
	const userIds = [adminUserId, regularUserId].filter(Boolean);
	if (userIds.length) await db.delete(users).where(inArray(users.id, userIds));
});

describe("admin analytics access", () => {
	test("tanpa sesi ditolak dengan 401", async () => {
		for (const path of [
			"overview",
			"categories",
			"statuses",
			"topics",
			"activity",
		]) {
			const res = await request(`/admin/analytics/${path}`);
			expect(res.status).toBe(401);
		}
	});

	test("pengguna biasa ditolak dengan 403", async () => {
		const res = await request("/admin/analytics/overview", nonAdminCookie);
		expect(res.status).toBe(403);
	});
});

describe("admin analytics data", () => {
	test("ringkasan total sama dengan jumlah aspirasi di database", async () => {
		const res = await request("/admin/analytics/overview", adminCookie);
		expect(res.status).toBe(200);
		const body = (await res.json()) as { totalAspirations: number };
		const [row] = await db.select({ total: count() }).from(aspirations);
		expect(body.totalAspirations).toBe(row.total);
	});

	test("distribusi kategori memuat kategori uji dengan satu aspirasi", async () => {
		const res = await request("/admin/analytics/categories", adminCookie);
		const body = (await res.json()) as { id: string; count: number }[];
		const row = body.find((item) => item.id === categoryId);
		expect(row?.count).toBe(1);
	});

	test("distribusi status selalu berisi kelima status dan jumlahnya bertipe angka", async () => {
		const res = await request("/admin/analytics/statuses", adminCookie);
		const body = (await res.json()) as { label: string; count: number }[];
		expect(body.map((item) => item.label)).toEqual([
			"accepted",
			"under_review",
			"in_progress",
			"completed",
			"rejected",
		]);
		for (const item of body) expect(typeof item.count).toBe("number");
	});

	test("hasil topik berbentuk daftar dengan jumlah angka", async () => {
		const res = await request("/admin/analytics/topics", adminCookie);
		expect(res.status).toBe(200);
		const body = (await res.json()) as { aspirationCount: number }[];
		for (const item of body) expect(typeof item.aspirationCount).toBe("number");
	});

	test("rentang tanggal di masa lalu tidak menghitung aspirasi uji", async () => {
		const res = await request(
			"/admin/analytics/overview?from=2000-01-01T00:00:00.000Z&to=2000-01-02T00:00:00.000Z",
			adminCookie,
		);
		const body = (await res.json()) as { totalAspirations: number };
		expect(body.totalAspirations).toBe(0);
	});

	test("frekuensi berbentuk daftar per hari", async () => {
		const res = await request("/admin/analytics/frequency", adminCookie);
		expect(res.status).toBe(200);
		const body = (await res.json()) as { date: string; submitted: number }[];
		for (const item of body) {
			expect(item.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
			expect(typeof item.submitted).toBe("number");
		}
	});

	test("aktivitas memuat perubahan status terbaru", async () => {
		const res = await request("/admin/analytics/activity?limit=5", adminCookie);
		expect(res.status).toBe(200);
		const body = (await res.json()) as {
			aspirationId: string;
			handlingStatus: string;
			createdAt: string;
		}[];
		expect(body[0]?.aspirationId).toBe(aspirationId);
		expect(body[0]?.handlingStatus).toBe("in_progress");
		expect(Number.isNaN(Date.parse(body[0].createdAt))).toBe(false);
	});
});
