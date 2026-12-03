import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { inArray } from "drizzle-orm";
import { app } from "../../app";
import { db } from "../../infra/database/database";
import {
	aiTopics,
	aspirationCategories,
	aspirations,
	aspirationTopics,
	aspirationVotes,
	users,
} from "../../infra/database/schema";

const RUN_ID = crypto.randomUUID().slice(0, 8);
const PERIOD_DATE = "2015-03-11";
const PERIOD_START = new Date("2015-03-08T17:00:00.000Z");

let userId: string;
let categoryId: string;
let topicId: string;
let otherUserId: string;
const aspirationIds: string[] = [];

async function request(path: string) {
	return app.handle(new Request(`http://localhost${path}`));
}

beforeAll(async () => {
	const [user, other] = await db
		.insert(users)
		.values([
			{
				email: `e2e-topic-user-${RUN_ID}@example.com`,
				name: "E2E Topic User",
				passwordHash: "x",
			},
			{
				email: `e2e-topic-other-${RUN_ID}@example.com`,
				name: "E2E Topic Other",
				passwordHash: "x",
			},
		])
		.returning({ id: users.id });
	userId = user.id;
	otherUserId = other.id;

	const [category] = await db
		.insert(aspirationCategories)
		.values({ name: `Topic ${RUN_ID}`, slug: `topic-${RUN_ID}`, sortOrder: 91 })
		.returning({ id: aspirationCategories.id });
	categoryId = category.id;

	const [topic] = await db
		.insert(aiTopics)
		.values({
			label: `Topik E2E ${RUN_ID}`,
			keywords: ["uji", "coba", "e2e"],
			description: "Deskripsi uji.",
		})
		.returning({ id: aiTopics.id });
	topicId = topic.id;

	const day = 24 * 60 * 60 * 1000;
	const base = PERIOD_START.getTime() + day;
	const rows = await db
		.insert(aspirations)
		.values([
			{ userId, categoryId, title: `A1 ${RUN_ID}`, description: "d", publishedAt: new Date(base) },
			{ userId, categoryId, title: `A2 ${RUN_ID}`, description: "d", publishedAt: new Date(base + day) },
			{
				userId,
				categoryId,
				title: `Ditolak ${RUN_ID}`,
				description: "d",
				handlingStatus: "rejected",
				publishedAt: new Date(base),
			},
			{ userId, categoryId, title: `Belum terbit ${RUN_ID}`, description: "d", publishedAt: null },
			{
				userId,
				categoryId,
				title: `Minggu lain ${RUN_ID}`,
				description: "d",
				publishedAt: new Date(PERIOD_START.getTime() - day),
			},
		])
		.returning({ id: aspirations.id });
	aspirationIds.push(...rows.map((row) => row.id));

	const [a1, a2, rejected, unpublished, otherWeek] = rows.map((row) => row.id);
	await db.insert(aspirationTopics).values([
		{ aspirationId: a1, topicId },
		{ aspirationId: a2, topicId },
		{ aspirationId: rejected, topicId },
		{ aspirationId: unpublished, topicId },
		{ aspirationId: otherWeek, topicId },
	]);

	await db.insert(aspirationVotes).values([
		{ aspirationId: a1, userId },
		{ aspirationId: a1, userId: otherUserId },
	]);
});

afterAll(async () => {
	if (aspirationIds.length)
		await db.delete(aspirations).where(inArray(aspirations.id, aspirationIds));
	if (topicId) await db.delete(aiTopics).where(inArray(aiTopics.id, [topicId]));
	await db.delete(users).where(inArray(users.id, [userId, otherUserId]));
	await db
		.delete(aspirationCategories)
		.where(inArray(aspirationCategories.id, [categoryId]));
});

describe("GET /topics", () => {
	test("menghitung hanya aspirasi terbit dan tidak ditolak dalam minggu terpilih", async () => {
		const res = await request(`/topics?period=week&date=${PERIOD_DATE}`);
		expect(res.status).toBe(200);
		const body = (await res.json()) as {
			items: { id: string; aspirationCount: number; rank: number }[];
		};
		const item = body.items.find((row) => row.id === topicId);
		expect(item?.aspirationCount).toBe(2);
	});

	test("mengurutkan berdasarkan jumlah dan memberi peringkat mulai dari 1", async () => {
		const res = await request(`/topics?period=week&date=${PERIOD_DATE}`);
		const body = (await res.json()) as {
			items: { rank: number; aspirationCount: number }[];
		};
		body.items.forEach((item, index) => {
			expect(item.rank).toBe(index + 1);
			if (index > 0)
				expect(item.aspirationCount).toBeLessThanOrEqual(
					body.items[index - 1].aspirationCount,
				);
		});
	});
});

describe("GET /topics/:id", () => {
	test("jumlah aspirasi sama dengan daftar dan total dukungan menjumlahkan suara", async () => {
		const res = await request(
			`/topics/${topicId}?period=week&date=${PERIOD_DATE}`,
		);
		expect(res.status).toBe(200);
		const body = (await res.json()) as {
			stats: { aspirationCount: number; totalSupport: number };
			aspirations: { title: string; supportCount: number }[];
			keywords: string[];
			description: string;
		};
		expect(body.stats.aspirationCount).toBe(2);
		expect(body.stats.totalSupport).toBe(2);
		expect(body.aspirations).toHaveLength(2);
		expect(body.description).toBe("Deskripsi uji.");
		expect(body.keywords).toEqual(["uji", "coba", "e2e"]);
	});

	test("periode bulanan mencakup aspirasi minggu lain di bulan yang sama", async () => {
		const res = await request(
			`/topics/${topicId}?period=month&date=${PERIOD_DATE}`,
		);
		const body = (await res.json()) as { stats: { aspirationCount: number } };
		expect(body.stats.aspirationCount).toBe(3);
	});

	test("topik yang tidak ada mengembalikan 404", async () => {
		const res = await request(
			"/topics/00000000-0000-4000-8000-000000000000?period=week",
		);
		expect(res.status).toBe(404);
	});

	test("id yang bukan uuid ditolak", async () => {
		const res = await request("/topics/bukan-uuid?period=week");
		expect(res.status).toBe(422);
	});
});
