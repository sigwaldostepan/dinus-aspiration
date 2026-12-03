import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { inArray } from "drizzle-orm";
import { app } from "../../app";
import { db } from "../../infra/database/database";
import {
	aspirationCategories,
	aspirations,
	sessions,
	users,
} from "../../infra/database/schema";
import { createToken, hashToken, ttlFor } from "../auth/token";

const PASSWORD = "correct-horse-battery";
const RUN_ID = crypto.randomUUID().slice(0, 8);
const emailFor = (label: string) => `e2e-admin-${label}-${RUN_ID}@example.com`;

const adminEmail = emailFor("admin");
const userEmail = emailFor("user");

const ADMIN_COOKIE = "dinus_aspiration_admin_session";

let adminCookie: string;
let nonAdminCookie: string;
let adminUserId: string;
let regularUserId: string;

let mergeSourceId: string;
let mergeTargetId: string;
let blockedCategoryId: string;
let emptyCategoryId: string;

let namedAspirationId: string;
let anonymousAspirationId: string;
let approvedAspirationId: string;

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
			{ email: adminEmail, name: "E2E Admin", role: "admin", passwordHash },
			{ email: userEmail, name: "E2E User", role: "user", passwordHash },
		])
		.returning({ id: users.id, role: users.role });

	adminUserId = inserted.find((row) => row.role === "admin")?.id ?? "";
	regularUserId = inserted.find((row) => row.role === "user")?.id ?? "";

	const login = await request("/admin/auth/login", {
		method: "POST",
		body: JSON.stringify({ email: adminEmail, password: PASSWORD }),
	});
	adminCookie = sessionCookie(login, ADMIN_COOKIE);

	// A session for a regular user on the admin app: the login endpoint blocks
	// this, so the row is inserted directly to exercise the role guard.
	const token = createToken();
	await db.insert(sessions).values({
		userId: regularUserId,
		app: "admin",
		tokenHash: hashToken(token),
		remember: false,
		expiresAt: new Date(Date.now() + ttlFor("admin")),
	});
	nonAdminCookie = `${ADMIN_COOKIE}=${token}`;

	const categories = await db
		.insert(aspirationCategories)
		.values([
			{
				name: `Merge Source ${RUN_ID}`,
				slug: `merge-source-${RUN_ID}`,
				sortOrder: 1,
			},
			{
				name: `Merge Target ${RUN_ID}`,
				slug: `merge-target-${RUN_ID}`,
				sortOrder: 2,
			},
			{ name: `Blocked ${RUN_ID}`, slug: `blocked-${RUN_ID}`, sortOrder: 3 },
			{ name: `Empty ${RUN_ID}`, slug: `empty-${RUN_ID}`, sortOrder: 4 },
		])
		.returning({
			id: aspirationCategories.id,
			name: aspirationCategories.name,
		});

	const categoryId = (name: string) =>
		categories.find((row) => row.name.startsWith(name))?.id ?? "";
	mergeSourceId = categoryId("Merge Source");
	mergeTargetId = categoryId("Merge Target");
	blockedCategoryId = categoryId("Blocked");
	emptyCategoryId = categoryId("Empty");

	const created = await db
		.insert(aspirations)
		.values([
			{
				userId: adminUserId,
				categoryId: blockedCategoryId,
				title: "Aspirasi bernama",
				description: "Deskripsi",
				isAnonymous: false,
				publishedAt: new Date(),
			},
			{
				userId: regularUserId,
				categoryId: blockedCategoryId,
				title: "Aspirasi anonim",
				description: "Deskripsi",
				isAnonymous: true,
				publishedAt: new Date(),
			},
			{
				userId: regularUserId,
				categoryId: mergeSourceId,
				title: "Gabung satu",
				description: "Deskripsi",
				publishedAt: new Date(),
			},
			{
				userId: regularUserId,
				categoryId: mergeSourceId,
				title: "Gabung dua",
				description: "Deskripsi",
				publishedAt: new Date(),
			},
			{
				userId: regularUserId,
				categoryId: mergeTargetId,
				title: "Untuk disetujui",
				description: "Deskripsi",
				publishedAt: new Date(),
			},
		])
		.returning({ id: aspirations.id, title: aspirations.title });

	const aspirationId = (title: string) =>
		created.find((row) => row.title === title)?.id ?? "";
	namedAspirationId = aspirationId("Aspirasi bernama");
	anonymousAspirationId = aspirationId("Aspirasi anonim");
	approvedAspirationId = aspirationId("Untuk disetujui");
});

afterAll(async () => {
	const userIds = [adminUserId, regularUserId].filter(Boolean);
	if (userIds.length) await db.delete(users).where(inArray(users.id, userIds));
	const categoryIds = [
		mergeSourceId,
		mergeTargetId,
		blockedCategoryId,
		emptyCategoryId,
	].filter(Boolean);
	if (categoryIds.length)
		await db
			.delete(aspirationCategories)
			.where(inArray(aspirationCategories.id, categoryIds));
});

describe("admin API (e2e)", () => {
	test("a regular user with an admin-app session gets 403", async () => {
		const res = await request("/admin/categories", {}, nonAdminCookie);
		expect(res.status).toBe(403);
	});

	test("list masks student identity and hides anonymous authors", async () => {
		const res = await request(
			`/admin/aspirations?q=Aspirasi&pageSize=50`,
			{},
			adminCookie,
		);
		expect(res.status).toBe(200);

		const body = (await res.json()) as {
			items: { id: string; authorName: string | null }[];
		};
		const named = body.items.find((item) => item.id === namedAspirationId);
		const anonymous = body.items.find(
			(item) => item.id === anonymousAspirationId,
		);

		expect(named?.authorName).toBe("E*E A***n");
		expect(anonymous?.authorName).toBeNull();
	});

	test("new aspirations are accepted and published on creation", async () => {
		const [row] = await db
			.select({
				handling: aspirations.handlingStatus,
				publishedAt: aspirations.publishedAt,
			})
			.from(aspirations)
			.where(inArray(aspirations.id, [approvedAspirationId]));
		expect(row.handling).toBe("accepted");
		expect(row.publishedAt).not.toBeNull();
	});

	test("reject requires a non-empty reason", async () => {
		const blank = await request(
			`/admin/aspirations/${namedAspirationId}/reject`,
			{ method: "POST", body: JSON.stringify({ reason: "   " }) },
			adminCookie,
		);
		expect(blank.status).toBe(422);

		const valid = await request(
			`/admin/aspirations/${namedAspirationId}/reject`,
			{
				method: "POST",
				body: JSON.stringify({ reason: "Duplikat dengan aspirasi lain." }),
			},
			adminCookie,
		);
		expect(valid.status).toBe(204);

		const [row] = await db
			.select({
				handling: aspirations.handlingStatus,
				reason: aspirations.rejectionReason,
			})
			.from(aspirations)
			.where(inArray(aspirations.id, [namedAspirationId]));
		expect(row.handling).toBe("rejected");
		expect(row.reason).toBe("Duplikat dengan aspirasi lain.");
	});

	test("handling endpoint rejects the rejected status", async () => {
		const res = await request(
			`/admin/aspirations/${approvedAspirationId}/handling`,
			{
				method: "PATCH",
				body: JSON.stringify({ handlingStatus: "rejected" }),
			},
			adminCookie,
		);
		expect(res.status).toBe(422);
	});

	test("a rejected aspiration can move back to an active status and clears its reason", async () => {
		const res = await request(
			`/admin/aspirations/${namedAspirationId}/handling`,
			{
				method: "PATCH",
				body: JSON.stringify({ handlingStatus: "under_review" }),
			},
			adminCookie,
		);
		expect(res.status).toBe(204);

		const [row] = await db
			.select({
				handling: aspirations.handlingStatus,
				reason: aspirations.rejectionReason,
				publishedAt: aspirations.publishedAt,
			})
			.from(aspirations)
			.where(inArray(aspirations.id, [namedAspirationId]));
		expect(row.handling).toBe("under_review");
		expect(row.reason).toBeNull();
		expect(row.publishedAt).not.toBeNull();
	});

	test("handling can be updated on any aspiration", async () => {
		const res = await request(
			`/admin/aspirations/${approvedAspirationId}/handling`,
			{
				method: "PATCH",
				body: JSON.stringify({ handlingStatus: "in_progress" }),
			},
			adminCookie,
		);
		expect(res.status).toBe(204);
	});

	test("official response is trimmed and rejects blank text", async () => {
		const blank = await request(
			`/admin/aspirations/${namedAspirationId}/response`,
			{ method: "PUT", body: JSON.stringify({ text: "   " }) },
			adminCookie,
		);
		expect(blank.status).toBe(422);

		const saved = await request(
			`/admin/aspirations/${namedAspirationId}/response`,
			{ method: "PUT", body: JSON.stringify({ text: "  Terima kasih.  " }) },
			adminCookie,
		);
		expect(saved.status).toBe(204);

		const [row] = await db
			.select({ text: aspirations.officialResponse })
			.from(aspirations)
			.where(inArray(aspirations.id, [namedAspirationId]));
		expect(row.text).toBe("Terima kasih.");
	});

	test("a category with aspirations cannot be deleted", async () => {
		const res = await request(
			`/admin/categories/${blockedCategoryId}`,
			{ method: "DELETE" },
			adminCookie,
		);
		expect(res.status).toBe(409);
	});

	test("an unused category can be deleted", async () => {
		const res = await request(
			`/admin/categories/${emptyCategoryId}`,
			{ method: "DELETE" },
			adminCookie,
		);
		expect(res.status).toBe(204);
	});

	test("merge moves every aspiration and removes the source category", async () => {
		const res = await request(
			`/admin/categories/${mergeSourceId}/merge`,
			{ method: "POST", body: JSON.stringify({ targetId: mergeTargetId }) },
			adminCookie,
		);
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ moved: 2 });

		const moved = await db
			.select({ id: aspirations.id })
			.from(aspirations)
			.where(inArray(aspirations.categoryId, [mergeSourceId]));
		expect(moved).toHaveLength(0);

		const [source] = await db
			.select({ id: aspirationCategories.id })
			.from(aspirationCategories)
			.where(inArray(aspirationCategories.id, [mergeSourceId]));
		expect(source).toBeUndefined();
	});
});
