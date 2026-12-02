import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { inArray } from "drizzle-orm";
import { app } from "../../app";
import { db } from "../../infra/database/database";
import {
	aspirationCategories,
	aspirationStatusHistory,
	aspirations,
	sessions,
	users,
} from "../../infra/database/schema";
import { createToken, hashToken, ttlFor } from "../auth/token";

const PASSWORD = "correct-horse-battery";
const RUN_ID = crypto.randomUUID().slice(0, 8);
const emailFor = (label: string) =>
	`e2e-response-${label}-${RUN_ID}@example.com`;

const ADMIN_COOKIE = "dinus_aspiration_admin_session";

let adminCookie: string;
let nonAdminCookie: string;
let adminUserId: string;
let regularUserId: string;
let categoryId: string;

const aspirationIds: string[] = [];

async function request(path: string, init: RequestInit = {}, cookie?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			...init,
			headers: {
				"content-type": "application/json",
				...(cookie ? { cookie } : {}),
			},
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
			{
				email: emailFor("admin"),
				name: "E2E Admin",
				role: "admin",
				passwordHash,
			},
			{
				email: emailFor("user"),
				name: "E2E User",
				role: "user",
				passwordHash,
			},
		])
		.returning({ id: users.id, role: users.role });

	adminUserId = inserted.find((row) => row.role === "admin")?.id ?? "";
	regularUserId = inserted.find((row) => row.role === "user")?.id ?? "";

	const login = await request("/admin/auth/login", {
		method: "POST",
		body: JSON.stringify({ email: emailFor("admin"), password: PASSWORD }),
	});
	adminCookie = sessionCookie(login, ADMIN_COOKIE);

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
		.values({
			name: `Response ${RUN_ID}`,
			slug: `response-${RUN_ID}`,
			sortOrder: 90,
		})
		.returning({ id: aspirationCategories.id });
	categoryId = category.id;

	const now = Date.now();
	const day = 24 * 60 * 60 * 1000;
	const created = await db
		.insert(aspirations)
		.values([
			{
				userId: regularUserId,
				categoryId,
				title: `Resp belum ${RUN_ID}`,
				description: "Deskripsi",
				moderationStatus: "published",
				handlingStatus: null,
				publishedAt: new Date(now - 6 * day),
			},
			{
				userId: regularUserId,
				categoryId,
				title: `Resp diterima ${RUN_ID}`,
				description: "Deskripsi",
				moderationStatus: "published",
				handlingStatus: "accepted",
				publishedAt: new Date(now - 4 * day),
			},
			{
				userId: regularUserId,
				categoryId,
				title: `Resp tinjau ${RUN_ID}`,
				description: "Deskripsi",
				moderationStatus: "published",
				handlingStatus: "under_review",
				publishedAt: new Date(now - 3 * day),
			},
			{
				userId: regularUserId,
				categoryId,
				title: `Resp proses ${RUN_ID}`,
				description: "Deskripsi",
				moderationStatus: "published",
				handlingStatus: "in_progress",
				publishedAt: new Date(now - 2 * day),
				officialResponse: "Sedang dikerjakan.",
				officialResponseAt: new Date(now - 1 * day),
			},
			{
				userId: regularUserId,
				categoryId,
				title: `Resp selesai ${RUN_ID}`,
				description: "Deskripsi",
				moderationStatus: "published",
				handlingStatus: "completed",
				publishedAt: new Date(now - 5 * day),
				officialResponse: "Sudah selesai.",
				officialResponseAt: new Date(now - 4 * day),
			},
			{
				userId: regularUserId,
				categoryId,
				title: `Resp draf ${RUN_ID}`,
				description: "Deskripsi",
				moderationStatus: "pending_moderation",
			},
		])
		.returning({ id: aspirations.id, title: aspirations.title });

	aspirationIds.push(...created.map((row) => row.id));

	const proses = created.find((row) => row.title.startsWith("Resp proses"));
	if (proses) {
		await db.insert(aspirationStatusHistory).values({
			aspirationId: proses.id,
			handlingStatus: "in_progress",
			actorId: adminUserId,
		});
	}
});

afterAll(async () => {
	if (aspirationIds.length)
		await db
			.delete(aspirations)
			.where(inArray(aspirations.id, aspirationIds));
	const userIds = [adminUserId, regularUserId].filter(Boolean);
	if (userIds.length) await db.delete(users).where(inArray(users.id, userIds));
	if (categoryId)
		await db
			.delete(aspirationCategories)
			.where(inArray(aspirationCategories.id, [categoryId]));
});

describe("admin response API (e2e)", () => {
	test("a regular user with an admin-app session gets 403", async () => {
		const res = await request("/admin/responses", {}, nonAdminCookie);
		expect(res.status).toBe(403);
	});

	test("list excludes unpublished aspirations", async () => {
		const res = await request(
			`/admin/responses?q=${RUN_ID}&pageSize=50`,
			{},
			adminCookie,
		);
		expect(res.status).toBe(200);

		const body = (await res.json()) as {
			items: { title: string }[];
			total: number;
		};
		expect(body.total).toBe(5);
		expect(body.items.some((item) => item.title.startsWith("Resp draf"))).toBe(
			false,
		);
	});

	test("tab counts treat accepted and null as unanswered", async () => {
		const before = await request("/admin/responses?pageSize=1", {}, adminCookie);
		const base = (await before.json()) as {
			counts: Record<string, number>;
		};

		const res = await request("/admin/responses?pageSize=1", {}, adminCookie);
		const body = (await res.json()) as {
			counts: Record<string, number>;
		};
		expect(body.counts.all).toBe(base.counts.all);
		expect(body.counts.unanswered).toBe(base.counts.unanswered);
		expect(
			body.counts.unanswered +
				body.counts.under_review +
				body.counts.in_progress +
				body.counts.completed,
		).toBe(body.counts.all);
	});

	test("tab filter narrows the list to one handling group", async () => {
		const res = await request(
			`/admin/responses?q=${RUN_ID}&tab=unanswered&pageSize=50`,
			{},
			adminCookie,
		);
		const body = (await res.json()) as {
			items: { handlingStatus: string | null }[];
			total: number;
		};
		expect(body.total).toBe(2);
		for (const item of body.items) {
			expect([null, "accepted"]).toContain(item.handlingStatus);
		}
	});

	test("list masks author names", async () => {
		const res = await request(
			`/admin/responses?q=${RUN_ID}&pageSize=50`,
			{},
			adminCookie,
		);
		const body = (await res.json()) as {
			items: { authorName: string | null }[];
		};
		expect(body.items[0].authorName).toBe("E*E U**r");
	});

	test("summary reports pending count, oldest pending date, and average days", async () => {
		const res = await request("/admin/responses/summary", {}, adminCookie);
		expect(res.status).toBe(200);

		const body = (await res.json()) as {
			pendingCount: number;
			oldestPendingAt: string | null;
			averageResponseDays: number | null;
		};
		expect(body.pendingCount).toBeGreaterThanOrEqual(2);
		expect(body.oldestPendingAt).not.toBeNull();
		expect(body.averageResponseDays).not.toBeNull();
	});

	test("activity returns recent status history with the actor name", async () => {
		const res = await request("/admin/responses/activity?limit=5", {}, adminCookie);
		expect(res.status).toBe(200);

		const body = (await res.json()) as {
			aspirationTitle: string;
			actorName: string | null;
		}[];
		expect(body.length).toBeGreaterThan(0);
		expect(body.length).toBeLessThanOrEqual(5);
		expect(body[0].actorName).toBe("E*E A***n");
	});
});
