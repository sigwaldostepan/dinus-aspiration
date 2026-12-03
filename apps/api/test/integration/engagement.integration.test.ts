import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import { db } from "../../src/infra/database/database";
import { aspirations } from "../../src/infra/database/schema";
import { aspirationEngagement } from "../../src/modules/aspiration-engagement";
import {
	cleanupRun,
	createCategory,
	createUser,
	SETUP_TIMEOUT_MS,
	webCookieFor,
} from "../support/db";

const app = new Elysia().use(aspirationEngagement);

let authorId: string;
let viewerId: string;
let authorCookie: string;
let viewerCookie: string;
let aspirationId: string;
let rejectedId: string;
let commentId: string;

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
	authorId = await createUser("engage-author");
	viewerId = await createUser("engage-viewer");
	authorCookie = await webCookieFor(authorId);
	viewerCookie = await webCookieFor(viewerId);
	const categoryId = await createCategory("engage-cat");

	const [published, rejected] = await db
		.insert(aspirations)
		.values([
			{
				userId: authorId,
				categoryId,
				title: "Lampu jalan mati",
				description: "Lampu jalan mati sejak minggu lalu.",
				publishedAt: new Date(),
			},
			{
				userId: authorId,
				categoryId,
				title: "Sudah ditolak",
				description: "Aspirasi yang ditolak.",
				handlingStatus: "rejected",
				publishedAt: new Date(),
			},
		])
		.returning({ id: aspirations.id });
	aspirationId = published.id;
	rejectedId = rejected.id;
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("GET /aspirations/published", () => {
	test("lists published aspirations with the paging envelope", async () => {
		const res = await request("GET", "/aspirations/published?pageSize=50");

		expect(res.status).toBe(200);
		const body = (await res.json()) as {
			items: { id: string }[];
			total: number;
			page: number;
			pageSize: number;
			categories: unknown[];
		};
		expect(body.page).toBe(1);
		expect(body.pageSize).toBe(50);
		expect(body.items.map((item) => item.id)).toContain(aspirationId);
		expect(Array.isArray(body.categories)).toBe(true);
	});

	test("hides rejected aspirations from public listings", async () => {
		const res = await request("GET", "/aspirations/published?pageSize=50");
		const ids = ((await res.json()) as { items: { id: string }[] }).items.map(
			(item) => item.id,
		);
		expect(ids).not.toContain(rejectedId);
	});

	test("masks the author's name", async () => {
		const res = await request("GET", "/aspirations/published?pageSize=50");
		const item = ((await res.json()) as { items: { id: string; author: { name: string | null } }[] })
			.items.find((entry) => entry.id === aspirationId);
		expect(item?.author.name).toContain("*");
		expect(item?.author.name).not.toContain("engage-author");
	});
});

describe("GET /aspirations/:id", () => {
	test("returns 404 for a rejected aspiration", async () => {
		const res = await request("GET", `/aspirations/${rejectedId}`);
		expect(res.status).toBe(404);
	});

	test("reports supportedByMe for the viewer", async () => {
		await request("POST", `/aspirations/${aspirationId}/votes`, undefined, viewerCookie);

		const asViewer = await request("GET", `/aspirations/${aspirationId}`, undefined, viewerCookie);
		const asAnonymous = await request("GET", `/aspirations/${aspirationId}`);

		expect(((await asViewer.json()) as { supportedByMe: boolean }).supportedByMe).toBe(true);
		expect(((await asAnonymous.json()) as { supportedByMe: boolean }).supportedByMe).toBe(false);
	});
});

describe("POST /aspirations/:id/votes", () => {
	test("requires a session", async () => {
		const res = await request("POST", `/aspirations/${aspirationId}/votes`);
		expect(res.status).toBe(401);
	});

	test("toggles the vote on and off", async () => {
		const on = await request("POST", `/aspirations/${aspirationId}/votes`, undefined, authorCookie);
		const onBody = (await on.json()) as { voteCount: number; supportedByMe: boolean };
		expect(onBody.supportedByMe).toBe(true);

		const off = await request("POST", `/aspirations/${aspirationId}/votes`, undefined, authorCookie);
		const offBody = (await off.json()) as { voteCount: number; supportedByMe: boolean };
		expect(offBody.supportedByMe).toBe(false);
		expect(offBody.voteCount).toBe(onBody.voteCount - 1);
	});

	test("returns 404 for a rejected aspiration", async () => {
		const res = await request("POST", `/aspirations/${rejectedId}/votes`, undefined, viewerCookie);
		expect(res.status).toBe(404);
	});
});

describe("comments", () => {
	test("creates a top-level comment", async () => {
		const res = await request(
			"POST",
			`/aspirations/${aspirationId}/comments`,
			{ body: "Saya juga mengalaminya." },
			viewerCookie,
		);

		expect(res.status).toBe(201);
		commentId = ((await res.json()) as { id: string }).id;
	});

	test("rejects a blank comment with 422", async () => {
		const res = await request(
			"POST",
			`/aspirations/${aspirationId}/comments`,
			{ body: "   " },
			viewerCookie,
		);
		expect(res.status).toBe(422);
	});

	test("allows a reply to a comment", async () => {
		const res = await request(
			"POST",
			`/aspirations/${aspirationId}/comments`,
			{ body: "Balasan.", parentId: commentId },
			authorCookie,
		);
		expect(res.status).toBe(201);
	});

	test("rejects a reply to a reply with 422", async () => {
		const reply = await request(
			"POST",
			`/aspirations/${aspirationId}/comments`,
			{ body: "Balasan kedua.", parentId: commentId },
			authorCookie,
		);
		const replyId = ((await reply.json()) as { id: string }).id;

		const nested = await request(
			"POST",
			`/aspirations/${aspirationId}/comments`,
			{ body: "Terlalu dalam.", parentId: replyId },
			viewerCookie,
		);
		expect(nested.status).toBe(422);
	});

	test("lists comments with the like state for the viewer", async () => {
		const res = await request(
			"GET",
			`/aspirations/${aspirationId}/comments`,
			undefined,
			viewerCookie,
		);

		const list = (await res.json()) as { id: string; likedByMe: boolean }[];
		expect(list.map((item) => item.id)).toContain(commentId);
		expect(list.find((item) => item.id === commentId)?.likedByMe).toBe(false);
	});

	test("toggles a comment like", async () => {
		const on = await request(
			"POST",
			`/aspirations/comments/${commentId}/likes`,
			undefined,
			authorCookie,
		);
		expect(await on.json()).toEqual({ likeCount: 1, likedByMe: true });

		const off = await request(
			"POST",
			`/aspirations/comments/${commentId}/likes`,
			undefined,
			authorCookie,
		);
		expect(await off.json()).toEqual({ likeCount: 0, likedByMe: false });
	});
});

describe("GET /aspirations/:id/responses", () => {
	test("returns an empty timeline for a new aspiration", async () => {
		const res = await request("GET", `/aspirations/${aspirationId}/responses`);
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual([]);
	});
});
