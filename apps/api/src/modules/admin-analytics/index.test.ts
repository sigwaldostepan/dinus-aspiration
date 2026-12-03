import {
	afterEach,
	beforeEach,
	describe,
	expect,
	mock,
	spyOn,
	test,
} from "bun:test";
import { Elysia } from "elysia";
import { AuthService } from "../auth/service";
import { adminAnalytics } from "./index";
import { AdminAnalyticsService } from "./service";

const ADMIN_COOKIE = "dinus_aspiration_admin_session=token";
const admin = {
	id: "admin-1",
	name: "Admin",
	email: "admin@example.com",
	role: "admin" as const,
};

const app = new Elysia().use(adminAnalytics);

function get(path: string, cookie = ADMIN_COOKIE) {
	return app.handle(
		new Request(`http://localhost${path}`, { headers: { cookie } }),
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

describe("admin analytics access", () => {
	test("returns 401 when there is no admin session", async () => {
		const res = await get("/admin/analytics/overview", "");
		expect(res.status).toBe(401);
		expect(await res.json()).toEqual({ message: "Belum masuk." });
	});

	test("returns 403 when a non-admin user is signed in", async () => {
		resolve.mockResolvedValueOnce({
			user: { ...admin, role: "user" },
			expiresAt: null,
			remember: true,
		});
		const res = await get("/admin/analytics/overview");
		expect(res.status).toBe(403);
		expect(await res.json()).toEqual({ message: "Akses ditolak." });
	});

	test("reads the session from the admin cookie", async () => {
		await get("/admin/analytics/overview");
		expect(resolve).toHaveBeenCalledWith("admin", "token");
	});
});

describe("GET /admin/analytics/overview", () => {
	test("passes the date range to the service and returns its totals", async () => {
		const overview = spyOn(AdminAnalyticsService, "overview").mockResolvedValue({
			totalAspirations: 10,
			publishedAspirations: 7,
			totalTopics: 3,
		});

		const res = await get(
			"/admin/analytics/overview?from=2026-01-01T00:00:00.000Z&to=2026-02-01T00:00:00.000Z",
		);

		expect(overview).toHaveBeenCalledWith({
			from: "2026-01-01T00:00:00.000Z",
			to: "2026-02-01T00:00:00.000Z",
		});
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({
			totalAspirations: 10,
			publishedAspirations: 7,
			totalTopics: 3,
		});
	});

	test("rejects a range that is not a date-time with 422", async () => {
		const overview = spyOn(AdminAnalyticsService, "overview");
		const res = await get("/admin/analytics/overview?from=kemarin");
		expect(res.status).toBe(422);
		expect(overview).not.toHaveBeenCalled();
	});
});

describe("GET /admin/analytics/categories", () => {
	test("returns category counts", async () => {
		spyOn(AdminAnalyticsService, "categories").mockResolvedValue([
			{ id: "cat-1", name: "Fasilitas", count: 4 },
		]);
		const res = await get("/admin/analytics/categories");
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual([
			{ id: "cat-1", name: "Fasilitas", count: 4 },
		]);
	});
});

describe("GET /admin/analytics/statuses", () => {
	test("returns the count per handling status", async () => {
		spyOn(AdminAnalyticsService, "statuses").mockResolvedValue([
			{ label: "accepted", count: 2 },
			{ label: "rejected", count: 0 },
		]);
		const res = await get("/admin/analytics/statuses");
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual([
			{ label: "accepted", count: 2 },
			{ label: "rejected", count: 0 },
		]);
	});
});

describe("GET /admin/analytics/topics", () => {
	test("returns the top topics by aspiration count", async () => {
		spyOn(AdminAnalyticsService, "topics").mockResolvedValue([
			{
				id: "topic-1",
				label: "Wi-Fi",
				description: null,
				aspirationCount: 5,
			},
		]);
		const res = await get("/admin/analytics/topics");
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual([
			{ id: "topic-1", label: "Wi-Fi", description: null, aspirationCount: 5 },
		]);
	});
});

describe("GET /admin/analytics/frequency", () => {
	test("returns daily submission counts", async () => {
		spyOn(AdminAnalyticsService, "frequency").mockResolvedValue([
			{ date: "2026-01-02", submitted: 3 },
		]);
		const res = await get("/admin/analytics/frequency");
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual([{ date: "2026-01-02", submitted: 3 }]);
	});
});

describe("GET /admin/analytics/activity", () => {
	test("converts the limit query to a number before calling the service", async () => {
		const activity = spyOn(AdminAnalyticsService, "activity").mockResolvedValue(
			[],
		);
		const res = await get("/admin/analytics/activity?limit=3");
		expect(activity).toHaveBeenCalledWith({ limit: 3 });
		expect(res.status).toBe(200);
	});

	test("rejects a limit above 20 with 422", async () => {
		const activity = spyOn(AdminAnalyticsService, "activity");
		const res = await get("/admin/analytics/activity?limit=21");
		expect(res.status).toBe(422);
		expect(activity).not.toHaveBeenCalled();
	});
});
