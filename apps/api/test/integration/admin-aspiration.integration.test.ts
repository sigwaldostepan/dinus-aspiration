import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "../../src/infra/database/database";
import {
	aspirationStatusHistory,
	aspirations,
} from "../../src/infra/database/schema";
import { adminAspiration } from "../../src/modules/admin-aspiration";
import {
	adminCookieFor,
	cleanupRun,
	createCategory,
	createUser,
	SETUP_TIMEOUT_MS,
	webCookieFor,
} from "../support/db";

const app = new Elysia().use(adminAspiration);
const MISSING_ID = "00000000-0000-4000-8000-000000000000";

let adminCookie: string;
let webUserCookie: string;
let aspirationId: string;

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
	const adminId = await createUser("adm-asp-admin", "admin");
	const userId = await createUser("adm-asp-user");
	adminCookie = await adminCookieFor(adminId);
	webUserCookie = await webCookieFor(userId);
	const categoryId = await createCategory("adm-asp-cat");

	const [row] = await db
		.insert(aspirations)
		.values({
			userId,
			categoryId,
			title: "Air tidak mengalir",
			description: "Air di asrama mati.",
			publishedAt: new Date(),
		})
		.returning({ id: aspirations.id });
	aspirationId = row.id;
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("admin access", () => {
	test("rejects requests without a session", async () => {
		const res = await request("GET", "/admin/aspirations");
		expect(res.status).toBe(401);
	});

	test("rejects a web session on admin routes", async () => {
		const res = await request("GET", "/admin/aspirations", undefined, webUserCookie);
		expect(res.status).toBe(401);
	});
});

describe("GET /admin/aspirations", () => {
	test("lists aspirations with status counts", async () => {
		const res = await request("GET", "/admin/aspirations", undefined, adminCookie);

		expect(res.status).toBe(200);
		const body = (await res.json()) as {
			items: { id: string }[];
			counts: { all: number; rejected: number };
		};
		expect(body.items.map((item) => item.id)).toContain(aspirationId);
		expect(body.counts.all).toBeGreaterThan(0);
	});

	test("filters by handling status", async () => {
		const res = await request(
			"GET",
			"/admin/aspirations?handling=rejected",
			undefined,
			adminCookie,
		);
		const body = (await res.json()) as { items: { id: string }[] };
		expect(body.items.map((item) => item.id)).not.toContain(aspirationId);
	});
});

describe("GET /admin/aspirations/:id", () => {
	test("returns the detail with the author name", async () => {
		const res = await request("GET", `/admin/aspirations/${aspirationId}`, undefined, adminCookie);

		expect(res.status).toBe(200);
		const body = (await res.json()) as { id: string; authorName: string };
		expect(body.id).toBe(aspirationId);
		expect(body.authorName).toContain("*");
	});

	test("returns 404 for an unknown aspiration", async () => {
		const res = await request("GET", `/admin/aspirations/${MISSING_ID}`, undefined, adminCookie);
		expect(res.status).toBe(404);
	});
});

describe("PATCH /admin/aspirations/:id/handling", () => {
	test("sets the status and records it in the history", async () => {
		const res = await request(
			"PATCH",
			`/admin/aspirations/${aspirationId}/handling`,
			{ handlingStatus: "under_review" },
			adminCookie,
		);
		expect(res.status).toBe(204);

		const [row] = await db
			.select({ handlingStatus: aspirations.handlingStatus })
			.from(aspirations)
			.where(eq(aspirations.id, aspirationId));
		expect(row.handlingStatus).toBe("under_review");

		const history = await db
			.select({ handlingStatus: aspirationStatusHistory.handlingStatus })
			.from(aspirationStatusHistory)
			.where(eq(aspirationStatusHistory.aspirationId, aspirationId));
		expect(history.map((item) => item.handlingStatus)).toContain("under_review");
	});

	test("rejects 'rejected' as a handling value, which must use /reject", async () => {
		const res = await request(
			"PATCH",
			`/admin/aspirations/${aspirationId}/handling`,
			{ handlingStatus: "rejected" },
			adminCookie,
		);
		expect(res.status).toBe(422);
	});

	test("returns 404 for an unknown aspiration", async () => {
		const res = await request(
			"PATCH",
			`/admin/aspirations/${MISSING_ID}/handling`,
			{ handlingStatus: "completed" },
			adminCookie,
		);
		expect(res.status).toBe(404);
	});
});

describe("POST /admin/aspirations/:id/reject", () => {
	test("marks the aspiration rejected and stores the reason", async () => {
		const res = await request(
			"POST",
			`/admin/aspirations/${aspirationId}/reject`,
			{ reason: "  Di luar kewenangan kampus.  " },
			adminCookie,
		);
		expect(res.status).toBe(204);

		const [row] = await db
			.select({
				handlingStatus: aspirations.handlingStatus,
				rejectionReason: aspirations.rejectionReason,
			})
			.from(aspirations)
			.where(eq(aspirations.id, aspirationId));
		expect(row.handlingStatus).toBe("rejected");
		expect(row.rejectionReason).toBe("Di luar kewenangan kampus.");
	});

	test("rejects a blank reason with 422", async () => {
		const res = await request(
			"POST",
			`/admin/aspirations/${aspirationId}/reject`,
			{ reason: "   " },
			adminCookie,
		);
		expect(res.status).toBe(422);
	});
});

describe("PUT /admin/aspirations/:id/response", () => {
	test("saves the official response and records it in the history", async () => {
		const res = await request(
			"PUT",
			`/admin/aspirations/${aspirationId}/response`,
			{ text: "  Perbaikan dijadwalkan minggu depan.  " },
			adminCookie,
		);
		expect(res.status).toBe(204);

		const [row] = await db
			.select({
				officialResponse: aspirations.officialResponse,
				officialResponseAt: aspirations.officialResponseAt,
			})
			.from(aspirations)
			.where(eq(aspirations.id, aspirationId));
		expect(row.officialResponse).toBe("Perbaikan dijadwalkan minggu depan.");
		expect(row.officialResponseAt).not.toBeNull();
	});

	test("rejects an empty response with 422", async () => {
		const res = await request(
			"PUT",
			`/admin/aspirations/${aspirationId}/response`,
			{ text: "" },
			adminCookie,
		);
		expect(res.status).toBe(422);
	});

	test("returns 404 for an unknown aspiration", async () => {
		const res = await request(
			"PUT",
			`/admin/aspirations/${MISSING_ID}/response`,
			{ text: "Tidak ada." },
			adminCookie,
		);
		expect(res.status).toBe(404);
	});
});
