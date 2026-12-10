import { dbClient } from "./infra/database/database";
import { logger } from "./infra/logger/logger";
import { AiTopicService } from "./modules/ai-topic/service";

try {
	await AiTopicService.runLockedBatch();
} catch (error) {
	logger.error({ err: error }, "AI topic worker gagal");
	process.exitCode = 1;
} finally {
	await dbClient.end();
}
