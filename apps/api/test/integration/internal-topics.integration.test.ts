import {
	afterAll,
	afterEach,
	describe,
	expect,
	mock,
	spyOn,
	test,
} from "bun:test";
import { inArray } from "drizzle-orm";
import { app } from "../../src/app";
import { env } from "../../src/infra/config/env";
import { db } from "../../src/infra/database/database";
import { workerRuns } from "../../src/infra/database/schema";
import { logger } from "../../src/infra/logger/logger";
import { AiTopicRepository } from "../../src/modules/ai-topic/repository";
import { AiTopicService } from "../../src/modules/ai-topic/service";

const insertedRunIds: string[] = [];
const originalSecret = env.TOPIC_WORKER_SECRET;

const flushAfterResponse = () =>
	new Promise<void>((resolve) => setTimeout(resolve, 0));

afterEach(() => {
	env.TOPIC_WORKER_SECRET = originalSecret;
	mock.restore();
});

afterAll(async () => {
	if (insertedRunIds.length > 0) {
		await db.delete(workerRuns).where(inArray(workerRuns.id, insertedRunIds));
	}
});

describe("httpLogger & internal topic worker status (integration)", () => {
	test("logs requests across mounted endpoints in app", async () => {
		const info = spyOn(logger, "info").mockImplementation(() => undefined as never);
		const warn = spyOn(logger, "warn").mockImplementation(() => undefined as never);

		const okRes = await app.handle(new Request("http://localhost/"));
		expect(okRes.status).toBe(200);

		const topicsRes = await app.handle(new Request("http://localhost/topics"));
		expect(topicsRes.status).toBe(200);

		const notFoundRes = await app.handle(
			new Request("http://localhost/nonexistent-route-check"),
		);
		expect(notFoundRes.status).toBe(404);

		await flushAfterResponse();

		expect(info).toHaveBeenCalledWith(
			expect.objectContaining({ method: "GET", path: "/", status: 200 }),
			"HTTP request completed",
		);
		expect(info).toHaveBeenCalledWith(
			expect.objectContaining({ method: "GET", path: "/topics", status: 200 }),
			"HTTP request completed",
		);
		expect(warn).toHaveBeenCalledWith(
			expect.objectContaining({
				method: "GET",
				path: "/nonexistent-route-check",
				status: 404,
			}),
			"HTTP request error",
		);
	});

	test("persists worker run outcome to worker_runs and exposes it via GET /internal/topics/status", async () => {
		env.TOPIC_WORKER_SECRET = "integration-worker-secret";

		const origRecord = AiTopicRepository.recordWorkerRun.bind(AiTopicRepository);
		spyOn(AiTopicRepository, "recordWorkerRun").mockImplementation(async (run) => {
			const row = await origRecord(run);
			if (row) insertedRunIds.push(row.id);
			return row;
		});
		spyOn(AiTopicService, "processBatch").mockResolvedValue({
			processed: 1,
			failed: 1,
			deferred: 0,
		});

		const runOutcome = await AiTopicService.runLockedBatch("http");
		expect(runOutcome).toMatchObject({
			status: "completed",
			outcome: "partial",
			success: true,
			result: { processed: 1, failed: 1, deferred: 0 },
		});

		const statusRes = await app.handle(
			new Request("http://localhost/internal/topics/status", {
				headers: { authorization: "Bearer integration-worker-secret" },
			}),
		);
		expect(statusRes.status).toBe(200);
		const body = (await statusRes.json()) as {
			running: boolean;
			lastRun: {
				id: string;
				trigger: string;
				status: string;
				success: boolean;
				processed: number;
				failed: number;
				deferred: number;
			} | null;
			lastExecutedRun: { id: string; status: string } | null;
		};

		expect(body.running).toBe(false);
		expect(body.lastRun).toMatchObject({
			id: insertedRunIds[0],
			trigger: "http",
			status: "partial",
			success: true,
			processed: 1,
			failed: 1,
			deferred: 0,
		});
		expect(body.lastExecutedRun?.id).toBe(insertedRunIds[0]);
	});
});
