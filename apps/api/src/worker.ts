import postgres from "postgres";
import { env } from "./infra/config/env";
import { dbClient } from "./infra/database/database";
import { logger } from "./infra/logger/logger";
import { AiTopicService } from "./modules/ai-topic/service";

const AI_TOPIC_LOCK_KEY = 827_341;

const client = postgres(env.DATABASE_URL, { prepare: false, max: 1 });

try {
	// Transaction-level lock: released automatically when the transaction ends,
	// and safe behind the Supabase transaction pooler.
	await client.begin(async (tx) => {
		const [lock] = await tx<{ locked: boolean }[]>`
			select pg_try_advisory_xact_lock(${AI_TOPIC_LOCK_KEY}) as locked
		`;

		if (!lock?.locked) {
			logger.info("AI topic worker dilewati, run sebelumnya masih berjalan");
			return;
		}

		const result = await AiTopicService.processBatch();
		logger.info(result, "AI topic worker selesai");
	});
} catch (error) {
	logger.error({ err: error }, "AI topic worker gagal");
	process.exitCode = 1;
} finally {
	await Promise.all([client.end(), dbClient.end()]);
}
