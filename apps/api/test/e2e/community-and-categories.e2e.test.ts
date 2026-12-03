import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { db } from "../../src/infra/database/database";
import { aspirations, users } from "../../src/infra/database/schema";
import { AuthService } from "../../src/modules/auth/service";
import {
	ADMIN_COOKIE,
	cleanupRun,
	RUN_ID,
	SETUP_TIMEOUT_MS,
	WEB_COOKIE,
} from "../support/db";
import { call } from "../support/http";

const PASSWORD = "correct-horse-battery";
const emailFor = (label: string) => `e2e-comm-${label}-${RUN_ID}@example.com`;

let authorCookie: string;
let viewerCookie: string;
let adminCookie: string;
let aspirationId: string;
let categoryId: string;
let commentId: string;

beforeAll(async () => {
	const passwordHash = await Bun.password.hash(PASSWORD);
	const [author, viewer, admin] = await db
		.insert(users)
		.values([
			{ email: emailFor("author"), name: "Penulis Komunitas", role: "user", passwordHash },
			{ email: emailFor("viewer"), name: "Pembaca Komunitas", role: "user", passwordHash },
			{ email: emailFor("admin"), name: "Admin Komunitas", role: "admin", passwordHash },
		])
		.returning({ id: users.id });
	authorCookie = `${WEB_COOKIE}=${await AuthService.createSession("web", author.id, true)}`;
	viewerCookie = `${WEB_COOKIE}=${await AuthService.createSession("web", viewer.id, true)}`;
	adminCookie = `${ADMIN_COOKIE}=${await AuthService.createSession("admin", admin.id, true)}`;

	const categories = await call("POST", "/admin/categories", {
		body: { name: `Komunitas ${RUN_ID}` },
		cookie: adminCookie,
	});
	categoryId = ((await categories.json()) as { id: string }).id;

	const submit = await call("POST", "/aspirations", {
		body: {
			title: "Kantin terlalu ramai",
			description: "Antrean kantin panjang saat jam makan siang.",
			categoryId,
			attachments: [],
			declaration: true,
		},
		cookie: authorCookie,
	});
	aspirationId = ((await submit.json()) as { aspiration: { id: string } }).aspiration.id;
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("journey: community engagement", () => {
	test("a viewer votes, comments, and replies; counts reach the owner's list", async () => {
		const vote = await call("POST", `/aspirations/${aspirationId}/votes`, {
			cookie: viewerCookie,
		});
		expect(await vote.json()).toEqual({ voteCount: 1, supportedByMe: true });

		const comment = await call("POST", `/aspirations/${aspirationId}/comments`, {
			body: { body: "Saya juga merasakannya." },
			cookie: viewerCookie,
		});
		expect(comment.status).toBe(201);
		commentId = ((await comment.json()) as { id: string }).id;

		const reply = await call("POST", `/aspirations/${aspirationId}/comments`, {
			body: { body: "Terima kasih atas dukungannya.", parentId: commentId },
			cookie: authorCookie,
		});
		expect(reply.status).toBe(201);

		const mine = await call("GET", "/aspirations/mine", { cookie: authorCookie });
		const item = ((await mine.json()) as {
			id: string;
			voteCount: number;
			commentCount: number;
		}[]).find((entry) => entry.id === aspirationId);
		expect(item?.voteCount).toBe(1);
		expect(item?.commentCount).toBe(2);
	}, 30_000);

	test("a viewer likes a comment and the author sees the like", async () => {
		const like = await call("POST", `/aspirations/comments/${commentId}/likes`, {
			cookie: authorCookie,
		});
		expect(await like.json()).toEqual({ likeCount: 1, likedByMe: true });

		const comments = await call("GET", `/aspirations/${aspirationId}/comments`, {
			cookie: authorCookie,
		});
		const row = ((await comments.json()) as { id: string; likeCount: number; likedByMe: boolean }[])
			.find((entry) => entry.id === commentId);
		expect(row?.likeCount).toBe(1);
		expect(row?.likedByMe).toBe(true);
	});

	test("the vote can be withdrawn and the count drops back", async () => {
		const unvote = await call("POST", `/aspirations/${aspirationId}/votes`, {
			cookie: viewerCookie,
		});
		expect(await unvote.json()).toEqual({ voteCount: 0, supportedByMe: false });
	});
});

describe("journey: category lifecycle", () => {
	let tempCategoryId: string;

	test("a new category is listed publicly, then hidden when deactivated", async () => {
		const created = await call("POST", "/admin/categories", {
			body: { name: `Sementara ${RUN_ID}` },
			cookie: adminCookie,
		});
		tempCategoryId = ((await created.json()) as { id: string }).id;

		const listed = await call("GET", "/aspirations/categories");
		const ids = ((await listed.json()) as { id: string }[]).map((item) => item.id);
		expect(ids).toContain(tempCategoryId);

		await call("PATCH", `/admin/categories/${tempCategoryId}/active`, {
			body: { active: false },
			cookie: adminCookie,
		});

		const hidden = await call("GET", "/aspirations/categories");
		const hiddenIds = ((await hidden.json()) as { id: string }[]).map((item) => item.id);
		expect(hiddenIds).not.toContain(tempCategoryId);
	});

	test("a submission to a deactivated category is refused with 422", async () => {
		const res = await call("POST", "/aspirations", {
			body: {
				title: "Ke kategori nonaktif",
				description: "Seharusnya ditolak.",
				categoryId: tempCategoryId,
				attachments: [],
				declaration: true,
			},
			cookie: authorCookie,
		});
		expect(res.status).toBe(422);
	});

	test("a category in use cannot be deleted, but can be merged away", async () => {
		const blocked = await call("DELETE", `/admin/categories/${categoryId}`, {
			cookie: adminCookie,
		});
		expect(blocked.status).toBe(409);

		const merged = await call("POST", `/admin/categories/${categoryId}/merge`, {
			body: { targetId: tempCategoryId },
			cookie: adminCookie,
		});
		expect(merged.status).toBe(200);
		expect(((await merged.json()) as { moved: number }).moved).toBeGreaterThanOrEqual(1);

		const after = await call("GET", "/aspirations/published?pageSize=50");
		const movedItem = ((await after.json()) as { items: { id: string; category: { id: string } }[] })
			.items.find((entry) => entry.id === aspirationId);
		expect(movedItem?.category.id).toBe(tempCategoryId);
	}, 30_000);
});

describe("journey: admin analytics reflect new data", () => {
	test("overview totals rise after a new aspiration", async () => {
		const created = await call("POST", "/admin/categories", {
			body: { name: `Analitik ${RUN_ID}` },
			cookie: adminCookie,
		});
		const analyticsCategoryId = ((await created.json()) as { id: string }).id;

		const before = (await (await call("GET", "/admin/analytics/overview", { cookie: adminCookie })).json()) as {
			totalAspirations: number;
		};

		const submit = await call("POST", "/aspirations", {
			body: {
				title: "Hitung di analitik",
				description: "Menambah total.",
				categoryId: analyticsCategoryId,
				attachments: [],
				declaration: true,
			},
			cookie: authorCookie,
		});
		expect(submit.status).toBe(201);

		const after = (await (await call("GET", "/admin/analytics/overview", { cookie: adminCookie })).json()) as {
			totalAspirations: number;
		};
		expect(after.totalAspirations - before.totalAspirations).toBe(1);
	}, 30_000);
});
