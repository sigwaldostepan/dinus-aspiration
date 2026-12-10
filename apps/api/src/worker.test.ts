import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import { dbClient } from "./infra/database/database";
import { logger } from "./infra/logger/logger";
import { AiTopicService } from "./modules/ai-topic/service";
import { runWorker } from "./worker";

afterEach(() => {
	mock.restore();
});

describe("runWorker", () => {
	test("does not set exitCode on success and closes dbClient", async () => {
		const run = spyOn(AiTopicService, "runLockedBatch").mockResolvedValue({
			status: "completed",
			outcome: "success",
			success: true,
			durationMs: 120,
			result: { processed: 2, failed: 0, deferred: 0 },
		});
		const end = spyOn(dbClient, "end").mockResolvedValue(undefined as never);
		const setExitCode = mock(() => {});

		const result = await runWorker(setExitCode);

		expect(run).toHaveBeenCalledWith("cron");
		expect(result).toMatchObject({ outcome: "success", success: true });
		expect(setExitCode).not.toHaveBeenCalled();
		expect(end).toHaveBeenCalledTimes(1);
	});

	test("does not set exitCode on partial failures (warn only)", async () => {
		spyOn(AiTopicService, "runLockedBatch").mockResolvedValue({
			status: "completed",
			outcome: "partial",
			success: true,
			durationMs: 250,
			result: { processed: 2, failed: 1, deferred: 0 },
		});
		const end = spyOn(dbClient, "end").mockResolvedValue(undefined as never);
		const setExitCode = mock(() => {});

		const result = await runWorker(setExitCode);

		expect(result).toMatchObject({ outcome: "partial", success: true });
		expect(setExitCode).not.toHaveBeenCalled();
		expect(end).toHaveBeenCalledTimes(1);
	});

	test("sets exitCode 1 when batch fails", async () => {
		spyOn(AiTopicService, "runLockedBatch").mockResolvedValue({
			status: "completed",
			outcome: "failed",
			success: false,
			durationMs: 90,
			result: { processed: 0, failed: 2, deferred: 0 },
		});
		const end = spyOn(dbClient, "end").mockResolvedValue(undefined as never);
		const setExitCode = mock(() => {});

		const result = await runWorker(setExitCode);

		expect(result).toMatchObject({ outcome: "failed", success: false });
		expect(setExitCode).toHaveBeenCalledWith(1);
		expect(end).toHaveBeenCalledTimes(1);
	});

	test("logs error, sets exitCode 1, and closes dbClient when runLockedBatch throws", async () => {
		const boom = new Error("connection lost");
		spyOn(AiTopicService, "runLockedBatch").mockRejectedValue(boom);
		const logError = spyOn(logger, "error").mockImplementation(() => undefined as never);
		const end = spyOn(dbClient, "end").mockResolvedValue(undefined as never);
		const setExitCode = mock(() => {});

		const result = await runWorker(setExitCode);

		expect(result).toBeNull();
		expect(logError).toHaveBeenCalledWith({ err: boom }, "AI topic worker gagal");
		expect(setExitCode).toHaveBeenCalledWith(1);
		expect(end).toHaveBeenCalledTimes(1);
	});
});
