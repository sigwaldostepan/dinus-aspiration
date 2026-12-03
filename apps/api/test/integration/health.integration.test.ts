import { describe, expect, test } from "bun:test";
import { Elysia } from "elysia";
import { health } from "../../src/modules/health";

const app = new Elysia().use(health);

describe("GET /health", () => {
	test("reports database and storage as ok", async () => {
		const res = await app.handle(new Request("http://localhost/health"));

		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ status: "ok", database: "ok", storage: "ok" });
	});
});
