import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import { eq } from "drizzle-orm";
import { db } from "../../src/infra/database/database";
import { aspirationAttachments, aspirations } from "../../src/infra/database/schema";
import { aspiration } from "../../src/modules/aspiration";
import {
	cleanupRun,
	createCategory,
	createUser,
	SETUP_TIMEOUT_MS,
	webCookieFor,
} from "../support/db";

const app = new Elysia().use(aspiration);

let userId: string;
let otherUserId: string;
let cookie: string;
let otherCookie: string;
let activeCategoryId: string;
let inactiveCategoryId: string;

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

const validSubmission = () => ({
	title: "Jalan rusak",
	description: "Jalan di depan gedung rusak.",
	categoryId: activeCategoryId,
	attachments: [],
	declaration: true,
});

beforeAll(async () => {
	userId = await createUser("aspiration-owner");
	otherUserId = await createUser("aspiration-other");
	cookie = await webCookieFor(userId);
	otherCookie = await webCookieFor(otherUserId);
	activeCategoryId = await createCategory("aspiration-active");
	inactiveCategoryId = await createCategory("aspiration-inactive", false);
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("GET /aspirations/categories", () => {
	test("returns only active categories", async () => {
		const res = await request("GET", "/aspirations/categories");

		const ids = ((await res.json()) as { id: string }[]).map((item) => item.id);
		expect(res.status).toBe(200);
		expect(ids).toContain(activeCategoryId);
		expect(ids).not.toContain(inactiveCategoryId);
	});
});

describe("POST /aspirations", () => {
	test("requires a session", async () => {
		const res = await request("POST", "/aspirations", validSubmission());
		expect(res.status).toBe(401);
	});

	test("requires the declaration to be true", async () => {
		const res = await request(
			"POST",
			"/aspirations",
			{ ...validSubmission(), declaration: false },
			cookie,
		);
		expect(res.status).toBe(422);
	});

	test("rejects an inactive category with 422", async () => {
		const res = await request(
			"POST",
			"/aspirations",
			{ ...validSubmission(), categoryId: inactiveCategoryId },
			cookie,
		);

		expect(res.status).toBe(422);
		expect(await res.json()).toEqual({ message: "Kategori tidak ditemukan." });
	});

	test("rejects more than three attachments", async () => {
		const attachment = { name: "a.pdf", type: "application/pdf", size: 10 };
		const res = await request(
			"POST",
			"/aspirations",
			{ ...validSubmission(), attachments: [attachment, attachment, attachment, attachment] },
			cookie,
		);
		expect(res.status).toBe(422);
	});

	test("creates the aspiration trimmed, accepted, and with one upload URL per attachment", async () => {
		const res = await request(
			"POST",
			"/aspirations",
			{
				...validSubmission(),
				title: "  Judul  ",
				isAnonymous: true,
				attachments: [
					{ name: "bukti.pdf", type: "application/pdf", size: 1024 },
					{ name: "foto.png", type: "image/png", size: 2048 },
				],
			},
			cookie,
		);

		expect(res.status).toBe(201);
		const body = (await res.json()) as {
			aspiration: { id: string; title: string; isAnonymous: boolean; handlingStatus: string };
			uploads: { attachmentId: string; url: string }[];
		};
		expect(body.aspiration.title).toBe("Judul");
		expect(body.aspiration.isAnonymous).toBe(true);
		expect(body.aspiration.handlingStatus).toBe("accepted");
		expect(body.uploads).toHaveLength(2);
		for (const upload of body.uploads) expect(upload.url).toStartWith("http");

		const [row] = await db
			.select({ publishedAt: aspirations.publishedAt })
			.from(aspirations)
			.where(eq(aspirations.id, body.aspiration.id));
		expect(row.publishedAt).not.toBeNull();
	});
});

describe("GET /aspirations/mine", () => {
	test("rejects anonymous requests", async () => {
		const res = await request("GET", "/aspirations/mine");
		expect(res.status).toBe(401);
	});

	test("lists only the signed-in user's aspirations", async () => {
		const mine = await request("GET", "/aspirations/mine", undefined, cookie);
		const others = await request("GET", "/aspirations/mine", undefined, otherCookie);

		const mineList = (await mine.json()) as { title: string }[];
		const othersList = (await others.json()) as { title: string }[];
		expect(mineList.map((item) => item.title)).toContain("Judul");
		expect(othersList.map((item) => item.title)).not.toContain("Judul");
	});

	test("reports vote and comment counts as zero for a new aspiration", async () => {
		const res = await request("GET", "/aspirations/mine", undefined, cookie);
		const list = (await res.json()) as { voteCount: number; commentCount: number }[];
		for (const item of list) {
			expect(item.voteCount).toBe(0);
			expect(item.commentCount).toBe(0);
		}
	});
});

describe("POST /aspirations/attachments/:id/confirm", () => {
	let attachmentId: string;

	beforeAll(async () => {
		const [owned] = await db
			.insert(aspirations)
			.values({
				userId,
				categoryId: activeCategoryId,
				title: "Lampiran",
				description: "Untuk uji konfirmasi",
			})
			.returning({ id: aspirations.id });
		const [row] = await db
			.insert(aspirationAttachments)
			.values({
				aspirationId: owned.id,
				storageKey: `integration/${crypto.randomUUID()}.pdf`,
				originalName: "missing.pdf",
				mimeType: "application/pdf",
				sizeBytes: 10,
			})
			.returning({ id: aspirationAttachments.id });
		attachmentId = row.id;
	}, SETUP_TIMEOUT_MS);

	test("returns 409 when the file is not in storage", async () => {
		const res = await request(
			"POST",
			`/aspirations/attachments/${attachmentId}/confirm`,
			undefined,
			cookie,
		);

		expect(res.status).toBe(409);
		expect(await res.json()).toEqual({ message: "Berkas belum terunggah." });
	});

	test("returns 404 for another user's attachment", async () => {
		const res = await request(
			"POST",
			`/aspirations/attachments/${attachmentId}/confirm`,
			undefined,
			otherCookie,
		);
		expect(res.status).toBe(404);
	});

	test("returns 404 for an unknown attachment", async () => {
		const res = await request(
			"POST",
			"/aspirations/attachments/00000000-0000-4000-8000-000000000000/confirm",
			undefined,
			cookie,
		);
		expect(res.status).toBe(404);
	});
});
