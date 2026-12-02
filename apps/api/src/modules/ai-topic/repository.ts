import { and, asc, eq, isNull, ne } from "drizzle-orm";
import { db } from "../../infra/database/database";
import {
	aiTopics,
	aspirations,
	aspirationTopics,
} from "../../infra/database/schema";

export abstract class AiTopicRepository {
	static findUnprocessed(limit: number) {
		return db
			.select({
				id: aspirations.id,
				title: aspirations.title,
				description: aspirations.description,
			})
			.from(aspirations)
			.leftJoin(
				aspirationTopics,
				eq(aspirationTopics.aspirationId, aspirations.id),
			)
			.where(
				and(
					ne(aspirations.handlingStatus, "rejected"),
					isNull(aspirationTopics.aspirationId),
				),
			)
			.orderBy(asc(aspirations.publishedAt))
			.limit(limit);
	}

	static findTopicLabels() {
		return db
			.select({ label: aiTopics.label })
			.from(aiTopics)
			.orderBy(asc(aiTopics.label));
	}

	static async saveAssignment(aspirationId: string, label: string) {
		await db.transaction(async (tx) => {
			await tx.insert(aiTopics).values({ label }).onConflictDoNothing();
			const [topic] = await tx
				.select({ id: aiTopics.id })
				.from(aiTopics)
				.where(eq(aiTopics.label, label))
				.limit(1);
			await tx
				.insert(aspirationTopics)
				.values({ aspirationId, topicId: topic.id })
				.onConflictDoNothing();
		});
	}
}
