import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import { Elysia, status, t } from "elysia";
import { logger } from "./logger";
import { httpLogger } from "./middleware";

afterEach(() => {
	mock.restore();
});

const flushAfterResponse = () =>
	new Promise<void>((resolve) => setTimeout(resolve, 0));

function createTestApp() {
	const subModule = new Elysia({ prefix: "/sub" })
		.get("/ok", () => ({ ok: true }))
		.post(
			"/created",
			({ set }) => {
				set.status = 201;
				return { created: true };
			},
		)
		.get("/returned-status", () => status(503, { message: "unavailable" }))
		.get("/thrown-status", () => {
			throw status(401, { message: "unauthorized" });
		})
		.post("/validated", ({ body }) => body, {
			body: t.Object({ name: t.String({ minLength: 1 }) }),
		})
		.get("/boom", () => {
			throw new Error("unexpected boom");
		});

	return new Elysia()
		.use(httpLogger)
		.get("/root", () => "ok")
		.use(subModule);
}

describe("httpLogger middleware", () => {
	test("logs 2xx responses across root and mounted modules at info level", async () => {
		const info = spyOn(logger, "info").mockImplementation(() => undefined as never);
		const app = createTestApp();

		const rootRes = await app.handle(new Request("http://localhost/root"));
		expect(rootRes.status).toBe(200);

		const subRes = await app.handle(
			new Request("http://localhost/sub/created", {
				method: "POST",
				headers: { "x-request-id": "req-123" },
			}),
		);
		expect(subRes.status).toBe(201);
		await flushAfterResponse();

		expect(info).toHaveBeenCalledTimes(2);
		expect(info.mock.calls[0]?.[0]).toMatchObject({
			method: "GET",
			path: "/root",
			status: 200,
		});
		expect(typeof (info.mock.calls[0]?.[0] as { durationMs: number }).durationMs).toBe("number");
		expect(info.mock.calls[1]?.[0]).toMatchObject({
			requestId: "req-123",
			method: "POST",
			path: "/sub/created",
			status: 201,
		});
	});

	test("logs 4xx responses (401, 404, 422) at warn level without altering response", async () => {
		const warn = spyOn(logger, "warn").mockImplementation(() => undefined as never);
		const app = createTestApp();

		const unauthRes = await app.handle(
			new Request("http://localhost/sub/thrown-status"),
		);
		expect(unauthRes.status).toBe(401);
		expect(await unauthRes.json()).toEqual({ message: "unauthorized" });

		const notFoundRes = await app.handle(new Request("http://localhost/missing"));
		expect(notFoundRes.status).toBe(404);

		const validationRes = await app.handle(
			new Request("http://localhost/sub/validated", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ name: "" }),
			}),
		);
		expect(validationRes.status).toBe(422);
		await flushAfterResponse();

		expect(warn).toHaveBeenCalledTimes(3);
		expect(warn.mock.calls[0]?.[0]).toMatchObject({
			method: "GET",
			path: "/sub/thrown-status",
			status: 401,
		});
		expect(warn.mock.calls[1]?.[0]).toMatchObject({
			method: "GET",
			path: "/missing",
			status: 404,
		});
		expect(warn.mock.calls[2]?.[0]).toMatchObject({
			method: "POST",
			path: "/sub/validated",
			status: 422,
		});
	});

	test("logs 5xx returned status and thrown errors at error level", async () => {
		const error = spyOn(logger, "error").mockImplementation(() => undefined as never);
		const app = createTestApp();

		const returned503 = await app.handle(
			new Request("http://localhost/sub/returned-status"),
		);
		expect(returned503.status).toBe(503);
		expect(await returned503.json()).toEqual({ message: "unavailable" });

		const boomRes = await app.handle(new Request("http://localhost/sub/boom"));
		expect(boomRes.status).toBe(500);
		await flushAfterResponse();

		expect(error).toHaveBeenCalledTimes(2);
		expect(error.mock.calls[0]?.[0]).toMatchObject({
			method: "GET",
			path: "/sub/returned-status",
			status: 503,
		});
		expect(error.mock.calls[1]?.[0]).toMatchObject({
			method: "GET",
			path: "/sub/boom",
			status: 500,
			err: expect.any(Error),
		});
	});

	test("does not include sensitive headers or query values in log payload", async () => {
		const info = spyOn(logger, "info").mockImplementation(() => undefined as never);
		const app = createTestApp();

		await app.handle(
			new Request("http://localhost/sub/ok?token=secret-query", {
				headers: {
					authorization: "Bearer top-secret",
					cookie: "session=secret-cookie",
				},
			}),
		);
		await flushAfterResponse();

		expect(info).toHaveBeenCalledTimes(1);
		const logged = JSON.stringify(info.mock.calls[0]?.[0]);
		expect(logged).not.toContain("top-secret");
		expect(logged).not.toContain("secret-cookie");
		expect(logged).not.toContain("secret-query");
	});
});
