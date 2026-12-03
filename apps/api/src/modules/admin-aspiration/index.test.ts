import {
	afterEach,
	beforeEach,
	describe,
	expect,
	mock,
	spyOn,
	test,
} from "bun:test";
import { Elysia, status } from "elysia";
import { AuthService } from "../auth/service";
import { adminAspiration } from "./index";
import { AdminAspirationService } from "./service";

const ADMIN_COOKIE = "dinus_aspiration_admin_session=token";
const ASPIRATION_ID = "11111111-1111-4111-8111-111111111111";
const admin = {
	id: "admin-1",
	name: "Admin",
	email: "admin@example.com",
	role: "admin" as const,
};

const app = new Elysia().use(adminAspiration);

function request(method: string, path: string, body?: unknown, cookie = ADMIN_COOKIE) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method,
			headers: {
				"content-type": "application/json",
				...(cookie ? { cookie } : {}),
			},
			body: body === undefined ? undefined : JSON.stringify(body),
		}),
	);
}

let resolve: ReturnType<typeof spyOn<typeof AuthService, "resolve">>;

beforeEach(() => {
	resolve = spyOn(AuthService, "resolve").mockImplementation(async (_app, token) =>
		token ? { user: admin, expiresAt: null, remember: true } : null,
	);
});

afterEach(() => {
	mock.restore();
});

describe("admin aspiration access", () => {
	test("returns 401 when there is no admin session", async () => {
		const res = await request("GET", "/admin/aspirations", undefined, "");
		expect(res.status).toBe(401);
	});

	test("returns 403 when a non-admin user is signed in", async () => {
		resolve.mockResolvedValueOnce({
			user: { ...admin, role: "user" },
			expiresAt: null,
			remember: true,
		});
		const res = await request("GET", "/admin/aspirations");
		expect(res.status).toBe(403);
	});
});

describe("GET /admin/aspirations", () => {
	test("passes list filters to the service with page and pageSize as numbers", async () => {
		const list = spyOn(AdminAspirationService, "list").mockResolvedValue({
			items: [],
			categories: [],
			total: 0,
			page: 2,
			pageSize: 5,
			counts: { all: 0, rejected: 0 },
		});

		const res = await request(
			"GET",
			"/admin/aspirations?q=kampus&handling=rejected&sort=oldest&page=2&pageSize=5",
		);

		expect(list).toHaveBeenCalledWith({
			q: "kampus",
			handling: "rejected",
			sort: "oldest",
			page: 2,
			pageSize: 5,
		});
		expect(res.status).toBe(200);
	});

	test("rejects an unknown handling status with 422", async () => {
		const list = spyOn(AdminAspirationService, "list");
		const res = await request("GET", "/admin/aspirations?handling=selesai");
		expect(res.status).toBe(422);
		expect(list).not.toHaveBeenCalled();
	});
});

describe("GET /admin/aspirations/:id", () => {
	test("returns the aspiration detail", async () => {
		spyOn(AdminAspirationService, "detail").mockResolvedValue({
			id: ASPIRATION_ID,
			title: "Wi-Fi lambat",
			description: "Sinyal lemah di perpustakaan",
			category: { id: "cat-1", name: "Fasilitas", slug: "fasilitas" },
			authorName: "A* B",
			isAnonymous: false,
			handlingStatus: "under_review",
			rejectionReason: null,
			attachments: [],
			officialResponse: null,
			officialResponseAt: null,
			createdAt: "2026-01-01T00:00:00.000Z",
		});

		const res = await request("GET", `/admin/aspirations/${ASPIRATION_ID}`);

		expect(res.status).toBe(200);
		expect(await res.json()).toMatchObject({ id: ASPIRATION_ID, title: "Wi-Fi lambat" });
	});

	test("returns 404 when the service cannot find the aspiration", async () => {
		spyOn(AdminAspirationService, "detail").mockImplementation(async () => {
			throw status(404, { message: "Aspirasi tidak ditemukan." });
		});

		const res = await request("GET", `/admin/aspirations/${ASPIRATION_ID}`);

		expect(res.status).toBe(404);
		expect(await res.json()).toEqual({ message: "Aspirasi tidak ditemukan." });
	});

	test("rejects a non-uuid id with 422", async () => {
		const detail = spyOn(AdminAspirationService, "detail");
		const res = await request("GET", "/admin/aspirations/bukan-uuid");
		expect(res.status).toBe(422);
		expect(detail).not.toHaveBeenCalled();
	});
});

describe("POST /admin/aspirations/:id/reject", () => {
	test("rejects with the reason and the acting admin id, then returns 204", async () => {
		const reject = spyOn(AdminAspirationService, "reject").mockResolvedValue();

		const res = await request("POST", `/admin/aspirations/${ASPIRATION_ID}/reject`, {
			reason: "Tidak sesuai kebijakan",
		});

		expect(reject).toHaveBeenCalledWith(
			ASPIRATION_ID,
			"Tidak sesuai kebijakan",
			"admin-1",
		);
		expect(res.status).toBe(204);
	});

	test("rejects an empty reason with 422", async () => {
		const reject = spyOn(AdminAspirationService, "reject");
		const res = await request("POST", `/admin/aspirations/${ASPIRATION_ID}/reject`, {
			reason: "",
		});
		expect(res.status).toBe(422);
		expect(reject).not.toHaveBeenCalled();
	});

	test("returns 404 when the aspiration does not exist", async () => {
		spyOn(AdminAspirationService, "reject").mockImplementation(async () => {
			throw status(404, { message: "Aspirasi tidak ditemukan." });
		});
		const res = await request("POST", `/admin/aspirations/${ASPIRATION_ID}/reject`, {
			reason: "Tidak sesuai",
		});
		expect(res.status).toBe(404);
	});
});

describe("PATCH /admin/aspirations/:id/handling", () => {
	test("updates the handling status and returns 204", async () => {
		const updateHandling = spyOn(
			AdminAspirationService,
			"updateHandling",
		).mockResolvedValue();

		const res = await request("PATCH", `/admin/aspirations/${ASPIRATION_ID}/handling`, {
			handlingStatus: "in_progress",
		});

		expect(updateHandling).toHaveBeenCalledWith(ASPIRATION_ID, "in_progress", "admin-1");
		expect(res.status).toBe(204);
	});

	test("rejects 'rejected' as a handling status, since rejecting has its own route", async () => {
		const updateHandling = spyOn(AdminAspirationService, "updateHandling");
		const res = await request("PATCH", `/admin/aspirations/${ASPIRATION_ID}/handling`, {
			handlingStatus: "rejected",
		});
		expect(res.status).toBe(422);
		expect(updateHandling).not.toHaveBeenCalled();
	});
});

describe("PUT /admin/aspirations/:id/response", () => {
	test("saves the official response and returns 204", async () => {
		const save = spyOn(
			AdminAspirationService,
			"saveOfficialResponse",
		).mockResolvedValue();

		const res = await request("PUT", `/admin/aspirations/${ASPIRATION_ID}/response`, {
			text: "Sudah kami perbaiki.",
		});

		expect(save).toHaveBeenCalledWith(ASPIRATION_ID, "Sudah kami perbaiki.", "admin-1");
		expect(res.status).toBe(204);
	});

	test("rejects a whitespace-only response with 422", async () => {
		const save = spyOn(AdminAspirationService, "saveOfficialResponse");
		const res = await request("PUT", `/admin/aspirations/${ASPIRATION_ID}/response`, {
			text: "   ",
		});
		expect(res.status).toBe(422);
		expect(save).not.toHaveBeenCalled();
	});
});
