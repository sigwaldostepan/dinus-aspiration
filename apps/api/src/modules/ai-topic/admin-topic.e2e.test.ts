import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { app } from "../../app";
import { db } from "../../infra/database/database";
import { aiTopics, sessions, users } from "../../infra/database/schema";
import { createToken, hashToken, ttlFor } from "../auth/token";
import { AiTopicRepository } from "./repository";

const PASSWORD = "correct-horse-battery";
const RUN_ID = crypto.randomUUID().slice(0, 8);
const emailFor = (label: string) => `e2e-topic-admin-${label}-${RUN_ID}@example.com`;
const ADMIN_COOKIE = "dinus_aspiration_admin_session";

let adminCookie: string;
let nonAdminCookie: string;
let adminUserId: string;
let regularUserId: string;
let topicId: string;

async function request(path: string, init: RequestInit = {}, cookie?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			...init,
			headers: {
				"content-type": "application/json",
				...(cookie ? { cookie } : {}),
			},
		}),
	);
}

function sessionCookie(res: Response, name: string) {
	const header = res.headers
		.getSetCookie()
		.find((c) => c.startsWith(`${name}=`));
	return header?.split(";")[0] ?? "";
}

beforeAll(async () => {
	const passwordHash = await Bun.password.hash(PASSWORD);
	const inserted = await db
		.insert(users)
		.values([
			{ email: emailFor("admin"), name: "E2E Admin", role: "admin", passwordHash },
			{ email: emailFor("user"), name: "E2E User", role: "user", passwordHash },
		])
		.returning({ id: users.id, role: users.role });
	adminUserId = inserted.find((row) => row.role === "admin")?.id ?? "";
	regularUserId = inserted.find((row) => row.role === "user")?.id ?? "";

	const login = await request("/admin/auth/login", {
		method: "POST",
		body: JSON.stringify({ email: emailFor("admin"), password: PASSWORD }),
	});
	adminCookie = sessionCookie(login, ADMIN_COOKIE);

	const token = createToken();
	await db.insert(sessions).values({
		userId: regularUserId,
		app: "admin",
		tokenHash: hashToken(token),
		remember: false,
		expiresAt: new Date(Date.now() + ttlFor("admin")),
	});
	nonAdminCookie = `${ADMIN_COOKIE}=${token}`;

	const [topic] = await db
		.insert(aiTopics)
		.values({
			label: `Topik Admin ${RUN_ID}`,
			keywords: ["uji", "admin", "edit"],
			description: "Deskripsi awal.",
		})
		.returning({ id: aiTopics.id });
	topicId = topic.id;
});

afterAll(async () => {
	if (topicId) await db.delete(aiTopics).where(eq(aiTopics.id, topicId));
	const userIds = [adminUserId, regularUserId].filter(Boolean);
	if (userIds.length) await db.delete(users).where(inArray(users.id, userIds));
});

function patch(id: string, body: unknown, cookie?: string) {
	return request(
		`/admin/topics/${id}`,
		{ method: "PATCH", body: JSON.stringify(body) },
		cookie,
	);
}

describe("PATCH /admin/topics/:id", () => {
	test("tanpa sesi ditolak dengan 401", async () => {
		const res = await patch(topicId, { description: "Baru." });
		expect(res.status).toBe(401);
	});

	test("pengguna biasa ditolak dengan 403", async () => {
		const res = await patch(topicId, { description: "Baru." }, nonAdminCookie);
		expect(res.status).toBe(403);
	});

	test("admin menyimpan deskripsi dan sudah tersimpan di database", async () => {
		const res = await patch(topicId, { description: "  Deskripsi dari admin.  " }, adminCookie);
		expect(res.status).toBe(204);
		const [row] = await db
			.select({ description: aiTopics.description })
			.from(aiTopics)
			.where(eq(aiTopics.id, topicId));
		expect(row.description).toBe("Deskripsi dari admin.");
	});

	test("deskripsi kosong ditolak dengan 422", async () => {
		const res = await patch(topicId, { description: "   " }, adminCookie);
		expect(res.status).toBe(422);
	});

	test("topik yang tidak ada mengembalikan 404", async () => {
		const res = await patch(
			"00000000-0000-4000-8000-000000000000",
			{ description: "Baru." },
			adminCookie,
		);
		expect(res.status).toBe(404);
	});

	test("pengisian otomatis worker tidak menimpa deskripsi yang sudah diedit admin", async () => {
		await AiTopicRepository.fillTopicFields(topicId, {
			keywords: ["worker", "baru", "kata"],
			description: "Deskripsi dari worker.",
		});
		const [row] = await db
			.select({ description: aiTopics.description })
			.from(aiTopics)
			.where(eq(aiTopics.id, topicId));
		expect(row.description).toBe("Deskripsi dari admin.");
	});
});
