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
import { env } from "../../infra/config/env";
import { AuthService } from "../auth/service";
import { adminTopic, aiTopic, internalTopic } from "./index";
import { AiTopicService } from "./service";

const TOPIC_ID = "44444444-4444-4444-8444-444444444444";
const ADMIN_COOKIE = "dinus_aspiration_admin_session=token";
const admin = {
	id: "admin-1",
	name: "Admin",
	email: "admin@example.com",
	role: "admin" as const,
};

const app = new Elysia().use(aiTopic).use(adminTopic).use(internalTopic);

const period = { type: "week" as const, start: "2026-01-05T00:00:00.000Z", end: "2026-01-11T23:59:59.999Z" };

const topicList = {
	period,
	trend: 12,
	summary: { analyzedCount: 20, topicCount: 3, dominantKeywordCount: 9, updatedAt: null },
	items: [
		{ id: TOPIC_ID, label: "Wi-Fi", keywords: ["wifi", "sinyal"], aspirationCount: 8, rank: 1, trend: null },
	],
	previous: { period, items: [] },
};

const topicDetail = {
	id: TOPIC_ID,
	label: "Wi-Fi",
	description: "Keluhan koneksi",
	keywords: ["wifi", "sinyal", "kampus"],
	period,
	stats: { aspirationCount: 1, totalSupport: 5 },
	aspirations: [
		{ id: "a-1", title: "Wi-Fi lambat", publishedAt: "2026-01-06T00:00:00.000Z", supportCount: 5 },
	],
};

function get(path: string) {
	return app.handle(new Request(`http://localhost${path}`));
}

function patch(path: string, body: unknown, cookie = ADMIN_COOKIE) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method: "PATCH",
			headers: {
				"content-type": "application/json",
				...(cookie ? { cookie } : {}),
			},
			body: JSON.stringify(body),
		}),
	);
}

beforeEach(() => {
	spyOn(AuthService, "resolve").mockImplementation(async (_app, token) =>
		token ? { user: admin, expiresAt: null, remember: true } : null,
	);
});

afterEach(() => {
	mock.restore();
});

describe("GET /topics", () => {
	test("defaults to the week period when none is given", async () => {
		const list = spyOn(AiTopicService, "listTopTopics").mockResolvedValue(topicList);

		const res = await get("/topics");

		expect(list).toHaveBeenCalledWith("week", undefined);
		expect(res.status).toBe(200);
		expect(await res.json()).toMatchObject({ trend: 12, items: [{ label: "Wi-Fi" }] });
	});

	test("passes the requested period and date to the service", async () => {
		const list = spyOn(AiTopicService, "listTopTopics").mockResolvedValue(topicList);

		await get("/topics?period=month&date=2026-01-15");

		expect(list).toHaveBeenCalledWith("month", "2026-01-15");
	});

	test("rejects an unknown period with 422", async () => {
		const list = spyOn(AiTopicService, "listTopTopics");
		const res = await get("/topics?period=year");
		expect(res.status).toBe(422);
		expect(list).not.toHaveBeenCalled();
	});

	test("rejects a date that is not YYYY-MM-DD with 422", async () => {
		const list = spyOn(AiTopicService, "listTopTopics");
		const res = await get("/topics?date=15-01-2026");
		expect(res.status).toBe(422);
		expect(list).not.toHaveBeenCalled();
	});
});

describe("GET /topics/:id", () => {
	test("returns the topic detail for the period", async () => {
		const detail = spyOn(AiTopicService, "getTopicDetail").mockResolvedValue(topicDetail);

		const res = await get(`/topics/${TOPIC_ID}?period=week&date=2026-01-10`);

		expect(detail).toHaveBeenCalledWith(TOPIC_ID, "week", "2026-01-10");
		expect(res.status).toBe(200);
		expect(await res.json()).toMatchObject({ id: TOPIC_ID, stats: { totalSupport: 5 } });
	});

	test("returns 404 when the topic does not exist", async () => {
		spyOn(AiTopicService, "getTopicDetail").mockImplementation(async () => {
			throw status(404, { message: "Topik tidak ditemukan." });
		});
		const res = await get(`/topics/${TOPIC_ID}`);
		expect(res.status).toBe(404);
		expect(await res.json()).toEqual({ message: "Topik tidak ditemukan." });
	});

	test("rejects a non-uuid id with 422", async () => {
		const detail = spyOn(AiTopicService, "getTopicDetail");
		const res = await get("/topics/wifi");
		expect(res.status).toBe(422);
		expect(detail).not.toHaveBeenCalled();
	});
});

describe("PATCH /admin/topics/:id", () => {
	test("updates the description and returns 204", async () => {
		const update = spyOn(AiTopicService, "updateDescription").mockResolvedValue();

		const res = await patch(`/admin/topics/${TOPIC_ID}`, {
			description: "Keluhan koneksi internet",
		});

		expect(update).toHaveBeenCalledWith(TOPIC_ID, "Keluhan koneksi internet");
		expect(res.status).toBe(204);
	});

	test("returns 401 without an admin session", async () => {
		const update = spyOn(AiTopicService, "updateDescription");
		const res = await patch(`/admin/topics/${TOPIC_ID}`, { description: "x" }, "");
		expect(res.status).toBe(401);
		expect(update).not.toHaveBeenCalled();
	});

	test("rejects a blank description with 422", async () => {
		const update = spyOn(AiTopicService, "updateDescription");
		const res = await patch(`/admin/topics/${TOPIC_ID}`, { description: "   " });
		expect(res.status).toBe(422);
		expect(update).not.toHaveBeenCalled();
	});

	test("returns 404 when the topic does not exist", async () => {
		spyOn(AiTopicService, "updateDescription").mockImplementation(async () => {
			throw status(404, { message: "Topik tidak ditemukan." });
		});
		const res = await patch(`/admin/topics/${TOPIC_ID}`, { description: "x" });
		expect(res.status).toBe(404);
	});
});

describe("POST /internal/topics/run", () => {
	const originalSecret = env.TOPIC_WORKER_SECRET;

	function trigger(authorization?: string) {
		return app.handle(
			new Request("http://localhost/internal/topics/run", {
				method: "POST",
				headers: authorization ? { authorization } : undefined,
			}),
		);
	}

	afterEach(() => {
		env.TOPIC_WORKER_SECRET = originalSecret;
	});

	test("returns 503 when TOPIC_WORKER_SECRET is not configured", async () => {
		env.TOPIC_WORKER_SECRET = "";
		const triggerSpy = spyOn(AiTopicService, "triggerBatch");

		const res = await trigger("Bearer anything");

		expect(res.status).toBe(503);
		expect(await res.json()).toEqual({
			message: "TOPIC_WORKER_SECRET belum dikonfigurasi.",
		});
		expect(triggerSpy).not.toHaveBeenCalled();
	});

	test("returns 401 when the Authorization header is missing", async () => {
		env.TOPIC_WORKER_SECRET = "super-secret";
		const triggerSpy = spyOn(AiTopicService, "triggerBatch");

		const res = await trigger();

		expect(res.status).toBe(401);
		expect(await res.json()).toEqual({ message: "Unauthorized." });
		expect(triggerSpy).not.toHaveBeenCalled();
	});

	test("returns 401 when the Bearer token is invalid", async () => {
		env.TOPIC_WORKER_SECRET = "super-secret";
		const triggerSpy = spyOn(AiTopicService, "triggerBatch");

		const res = await trigger("Bearer wrong-secret");

		expect(res.status).toBe(401);
		expect(await res.json()).toEqual({ message: "Unauthorized." });
		expect(triggerSpy).not.toHaveBeenCalled();
	});

	test("returns 202 accepted when authorized and triggerBatch accepts", async () => {
		env.TOPIC_WORKER_SECRET = "super-secret";
		const triggerSpy = spyOn(AiTopicService, "triggerBatch").mockReturnValue({
			status: "accepted",
		});

		const res = await trigger("Bearer super-secret");

		expect(triggerSpy).toHaveBeenCalledTimes(1);
		expect(res.status).toBe(202);
		expect(await res.json()).toEqual({ status: "accepted" });
	});

	test("returns 202 skipped when triggerBatch returns skipped", async () => {
		env.TOPIC_WORKER_SECRET = "super-secret";
		const triggerSpy = spyOn(AiTopicService, "triggerBatch").mockReturnValue({
			status: "skipped",
		});

		const res = await trigger("Bearer super-secret");

		expect(triggerSpy).toHaveBeenCalledTimes(1);
		expect(res.status).toBe(202);
		expect(await res.json()).toEqual({ status: "skipped" });
	});
});

describe("GET /internal/topics/status", () => {
	const originalSecret = env.TOPIC_WORKER_SECRET;

	function getStatus(authorization?: string) {
		return app.handle(
			new Request("http://localhost/internal/topics/status", {
				method: "GET",
				headers: authorization ? { authorization } : undefined,
			}),
		);
	}

	afterEach(() => {
		env.TOPIC_WORKER_SECRET = originalSecret;
	});

	test("returns 503 when TOPIC_WORKER_SECRET is not configured", async () => {
		env.TOPIC_WORKER_SECRET = "";
		const statusSpy = spyOn(AiTopicService, "getWorkerStatus");

		const res = await getStatus("Bearer anything");

		expect(res.status).toBe(503);
		expect(statusSpy).not.toHaveBeenCalled();
	});

	test("returns 401 when the Bearer token is missing or invalid", async () => {
		env.TOPIC_WORKER_SECRET = "super-secret";
		const statusSpy = spyOn(AiTopicService, "getWorkerStatus");

		const missingRes = await getStatus();
		expect(missingRes.status).toBe(401);

		const invalidRes = await getStatus("Bearer wrong-secret");
		expect(invalidRes.status).toBe(401);
		expect(statusSpy).not.toHaveBeenCalled();
	});

	test("returns 200 with running and last run status when authorized", async () => {
		env.TOPIC_WORKER_SECRET = "super-secret";
		const payload = {
			running: false,
			lastRun: {
				id: "run-1",
				trigger: "cron" as const,
				status: "success" as const,
				success: true,
				processed: 3,
				failed: 0,
				deferred: 0,
				errorMessage: null,
				startedAt: "2026-01-10T00:00:00.000Z",
				finishedAt: "2026-01-10T00:00:05.000Z",
				durationMs: 5000,
			},
			lastExecutedRun: {
				id: "run-1",
				trigger: "cron" as const,
				status: "success" as const,
				success: true,
				processed: 3,
				failed: 0,
				deferred: 0,
				errorMessage: null,
				startedAt: "2026-01-10T00:00:00.000Z",
				finishedAt: "2026-01-10T00:00:05.000Z",
				durationMs: 5000,
			},
		};
		const statusSpy = spyOn(AiTopicService, "getWorkerStatus").mockResolvedValue(
			payload,
		);

		const res = await getStatus("Bearer super-secret");

		expect(statusSpy).toHaveBeenCalledTimes(1);
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual(payload);
	});
});
