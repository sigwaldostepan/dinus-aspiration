import { dbClient } from "./infra/database/database";
import { logger } from "./infra/logger/logger";
import { AiTopicService } from "./modules/ai-topic/service";

export async function runWorker(
	setExitCode: (code: number) => void = (code) => {
		process.exitCode = code;
	},
) {
	try {
		const report = await AiTopicService.runLockedBatch("cron");
		if (!report.success) {
			setExitCode(1);
		}
		return report;
	} catch (error) {
		logger.error({ err: error }, "AI topic worker gagal");
		setExitCode(1);
		return null;
	} finally {
		await dbClient.end();
	}
}

if (import.meta.main) {
	await runWorker();
}
