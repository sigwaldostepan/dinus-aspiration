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

const RUN_ID = crypto.randomUUID().slice(0, 8);
const WEB_COOKIE = "dinus_aspiration_session";

let userId: string;
let userCookie: string;
let categoryId: string;
let aspirationId: string;
let commentId: string;
let replyId: string;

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

beforeAll(async () => {
	const [user] = await db
		.insert(users)
		.values({
			email: `e2e-engage-${RUN_ID}@example.com`,
			name: "E2E Engage",
			passwordHash: "unused",
		})
		.returning({ id: users.id });
	userId = user.id;

	const token = createToken();
	await db.insert(sessions).values({
		userId,
		app: "web",
		tokenHash: hashToken(token),
		remember: false,
		expiresAt: new Date(Date.now() + ttlFor("web")),
	});
	userCookie = `${WEB_COOKIE}=${token}`;

	const [category] = await db
		.insert(aspirationCategories)
		.values({ name: `Engage ${RUN_ID}`, slug: `engage-${RUN_ID}` })
		.returning({ id: aspirationCategories.id });
	categoryId = category.id;

	const [aspiration] = await db
		.insert(aspirations)
		.values({
			userId,
			categoryId,
			title: "Engagement",
			description: "Deskripsi",
			handlingStatus: "accepted",
			publishedAt: new Date(),
		})
		.returning({ id: aspirations.id });
	aspirationId = aspiration.id;
});

afterAll(async () => {
	await db.delete(aspirations).where(inArray(aspirations.id, [aspirationId]));
	await db
		.delete(aspirationCategories)
		.where(inArray(aspirationCategories.id, [categoryId]));
	await db.delete(users).where(inArray(users.id, [userId]));
});

describe("published list", () => {
	test("rejected aspirations are not listed", async () => {
		const [rejected] = await db
			.insert(aspirations)
			.values({
				userId,
				categoryId,
				title: `Rejected ${RUN_ID}`,
				description: "Deskripsi",
				handlingStatus: "rejected",
				rejectionReason: "Duplikat.",
				publishedAt: new Date(),
			})
			.returning({ id: aspirations.id });

		const res = await request(`/aspirations/published?q=${RUN_ID}`);
		const body = (await res.json()) as { items: { id: string }[] };
		expect(body.items.map((item) => item.id)).not.toContain(rejected.id);

		await db.delete(aspirations).where(inArray(aspirations.id, [rejected.id]));
	});

	test("handling filter returns only aspirations with that status", async () => {
		const res = await request(
			`/aspirations/published?handling=accepted&categoryId=${categoryId}`,
		);
		const body = (await res.json()) as {
			items: { id: string; handlingStatus: string | null }[];
		};
		expect(body.items.length).toBeGreaterThan(0);
		for (const item of body.items) expect(item.handlingStatus).toBe("accepted");
	});

	test("multiple handling values return aspirations matching any of them", async () => {
		const res = await request(
			`/aspirations/published?handling=accepted&handling=completed&categoryId=${categoryId}`,
		);
		const body = (await res.json()) as {
			items: { handlingStatus: string }[];
		};
		for (const item of body.items)
			expect(["accepted", "completed"]).toContain(item.handlingStatus);
	});

	test("most_supported sorts by vote count", async () => {
		const res = await request(
			`/aspirations/published?sort=most_supported&categoryId=${categoryId}`,
		);
		const body = (await res.json()) as { items: { voteCount: number }[] };
		const counts = body.items.map((item) => item.voteCount);
		expect(counts).toEqual([...counts].sort((a, b) => b - a));
	});
});

describe("upvote", () => {
	test("anonymous vote is rejected", async () => {
		const res = await request(`/aspirations/${aspirationId}/votes`, {
			method: "POST",
		});
		expect(res.status).toBe(401);
	});

	test("first vote supports, second vote removes support", async () => {
		const first = await request(
			`/aspirations/${aspirationId}/votes`,
			{ method: "POST" },
			userCookie,
		);
		expect(await first.json()).toEqual({ voteCount: 1, supportedByMe: true });

		const second = await request(
			`/aspirations/${aspirationId}/votes`,
			{ method: "POST" },
			userCookie,
		);
		expect(await second.json()).toEqual({ voteCount: 0, supportedByMe: false });
	});
});

describe("comments", () => {
	test("top-level comment is created", async () => {
		const res = await request(
			`/aspirations/${aspirationId}/comments`,
			{ method: "POST", body: JSON.stringify({ body: "Setuju" }) },
			userCookie,
		);
		expect(res.status).toBe(201);
		commentId = ((await res.json()) as { id: string }).id;
	});

	test("reply to a top-level comment is created", async () => {
		const res = await request(
			`/aspirations/${aspirationId}/comments`,
			{
				method: "POST",
				body: JSON.stringify({ body: "Balasan", parentId: commentId }),
			},
			userCookie,
		);
		expect(res.status).toBe(201);
		replyId = ((await res.json()) as { id: string }).id;
	});

	test("reply to a reply is rejected", async () => {
		const res = await request(
			`/aspirations/${aspirationId}/comments`,
			{
				method: "POST",
				body: JSON.stringify({ body: "Terlalu dalam", parentId: replyId }),
			},
			userCookie,
		);
		expect(res.status).toBe(422);
	});
});
