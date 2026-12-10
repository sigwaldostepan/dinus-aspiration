import {
	and,
	asc,
	count,
	countDistinct,
	desc,
	eq,
	gte,
	inArray,
	isNotNull,
	isNull,
	lt,
	max,
	ne,
	or,
	sql,
} from "drizzle-orm";
import { db } from "../../infra/database/database";
import {
	aiTopics,
	aspirations,
	aspirationTopics,
	aspirationVotes,
	workerRuns,
} from "../../infra/database/schema";

const publishedAspiration = and(
	isNotNull(aspirations.publishedAt),
	ne(aspirations.handlingStatus, "rejected"),
);

export abstract class AiTopicRepository {
	static findTopTopics(range: { start: Date; end: Date }, limit: number) {
		return db
			.select({
				id: aiTopics.id,
				label: aiTopics.label,
				keywords: aiTopics.keywords,
				aspirationCount: count(aspirations.id),
			})
			.from(aiTopics)
			.innerJoin(aspirationTopics, eq(aspirationTopics.topicId, aiTopics.id))
			.innerJoin(aspirations, eq(aspirations.id, aspirationTopics.aspirationId))
			.where(
				and(
					publishedAspiration,
					gte(aspirations.publishedAt, range.start),
					lt(aspirations.publishedAt, range.end),
				),
			)
			.groupBy(aiTopics.id)
			.orderBy(desc(count(aspirations.id)), asc(aiTopics.label))
			.limit(limit);
	}

	static findTopicCounts(range: { start: Date; end: Date }, topicIds: string[]) {
		return db
			.select({
				id: aiTopics.id,
				aspirationCount: count(aspirations.id),
			})
			.from(aiTopics)
			.innerJoin(aspirationTopics, eq(aspirationTopics.topicId, aiTopics.id))
			.innerJoin(aspirations, eq(aspirations.id, aspirationTopics.aspirationId))
			.where(
				and(
					inArray(aiTopics.id, topicIds),
					publishedAspiration,
					gte(aspirations.publishedAt, range.start),
					lt(aspirations.publishedAt, range.end),
				),
			)
			.groupBy(aiTopics.id);
	}

	static findPeriodSummary(range: { start: Date; end: Date }) {
		return db
			.select({
				analyzedCount: countDistinct(aspirationTopics.aspirationId),
				topicCount: countDistinct(aspirationTopics.topicId),
				updatedAt: max(aspirationTopics.createdAt),
			})
			.from(aspirationTopics)
			.innerJoin(aspirations, eq(aspirations.id, aspirationTopics.aspirationId))
			.where(
				and(
					publishedAspiration,
					gte(aspirations.publishedAt, range.start),
					lt(aspirations.publishedAt, range.end),
				),
			);
	}

	static findTopicById(topicId: string) {
		return db
			.select({
				id: aiTopics.id,
				label: aiTopics.label,
				description: aiTopics.description,
				keywords: aiTopics.keywords,
			})
			.from(aiTopics)
			.where(eq(aiTopics.id, topicId))
			.limit(1);
	}

	static findTopicAspirations(topicId: string, range: { start: Date; end: Date }) {
		return db
			.select({
				id: aspirations.id,
				title: aspirations.title,
				publishedAt: aspirations.publishedAt,
				supportCount: sql<number>`(select count(*) from ${aspirationVotes} where ${aspirationVotes.aspirationId} = ${aspirations.id})::int`,
			})
			.from(aspirationTopics)
			.innerJoin(aspirations, eq(aspirations.id, aspirationTopics.aspirationId))
			.where(
				and(
					eq(aspirationTopics.topicId, topicId),
					publishedAspiration,
					gte(aspirations.publishedAt, range.start),
					lt(aspirations.publishedAt, range.end),
				),
			)
			.orderBy(desc(aspirations.publishedAt));
	}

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
					isNotNull(aspirations.publishedAt),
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

	static findTopicsMissingFields(limit: number) {
		return db
			.select({
				id: aiTopics.id,
				label: aiTopics.label,
			})
			.from(aiTopics)
			.where(or(isNull(aiTopics.keywords), isNull(aiTopics.description)))
			.orderBy(asc(aiTopics.label))
			.limit(limit);
	}

	static findSampleTitles(topicId: string, limit: number) {
		return db
			.select({ title: aspirations.title, description: aspirations.description })
			.from(aspirationTopics)
			.innerJoin(aspirations, eq(aspirations.id, aspirationTopics.aspirationId))
			.where(eq(aspirationTopics.topicId, topicId))
			.limit(limit);
	}

	static async updateDescription(topicId: string, description: string) {
		const rows = await db
			.update(aiTopics)
			.set({ description })
			.where(eq(aiTopics.id, topicId))
			.returning({ id: aiTopics.id });
		return rows.length > 0;
	}

	static async fillTopicFields(
		topicId: string,
		{ keywords, description }: { keywords: string[] | null; description: string | null },
	) {
		await db.transaction(async (tx) => {
			await tx
				.update(aiTopics)
				.set({ keywords })
				.where(and(eq(aiTopics.id, topicId), isNull(aiTopics.keywords)));
			await tx
				.update(aiTopics)
				.set({ description })
				.where(and(eq(aiTopics.id, topicId), isNull(aiTopics.description)));
		});
	}

	static async saveAssignment(
		aspirationId: string,
		{
			label,
			keywords,
			description,
		}: { label: string; keywords: string[] | null; description: string | null },
	) {
		await db.transaction(async (tx) => {
			await tx
				.insert(aiTopics)
				.values({ label, keywords, description })
				.onConflictDoNothing();
			const [topic] = await tx
				.select({ id: aiTopics.id })
				.from(aiTopics)
				.where(eq(aiTopics.label, label))
				.limit(1);
			await tx
				.update(aiTopics)
				.set({ keywords })
				.where(and(eq(aiTopics.id, topic.id), isNull(aiTopics.keywords)));
			await tx
				.update(aiTopics)
				.set({ description })
				.where(and(eq(aiTopics.id, topic.id), isNull(aiTopics.description)));
			await tx
				.insert(aspirationTopics)
				.values({ aspirationId, topicId: topic.id })
				.onConflictDoNothing();
		});
	}

	static async recordWorkerRun(run: typeof workerRuns.$inferInsert) {
		const [row] = await db.insert(workerRuns).values(run).returning();
		return row;
	}

	static async findLatestWorkerRun(workerName: string) {
		const [row] = await db
			.select()
			.from(workerRuns)
			.where(eq(workerRuns.workerName, workerName))
			.orderBy(desc(workerRuns.finishedAt))
			.limit(1);
		return row ?? null;
	}

	static async findLatestExecutedWorkerRun(workerName: string) {
		const [row] = await db
			.select()
			.from(workerRuns)
			.where(
				and(
					eq(workerRuns.workerName, workerName),
					ne(workerRuns.status, "skipped"),
				),
			)
			.orderBy(desc(workerRuns.finishedAt))
			.limit(1);
		return row ?? null;
	}
}
