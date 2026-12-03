import { AiTopicService } from "../src/modules/ai-topic/service";

const BATCH_SIZE = 10;
const result = await AiTopicService.backfillTopicFields(BATCH_SIZE);
console.log(
	`Backfill topik: ${result.filled} terisi, ${result.failed} gagal, ${result.remaining} sisa batch ini.`,
);
process.exit(0);
