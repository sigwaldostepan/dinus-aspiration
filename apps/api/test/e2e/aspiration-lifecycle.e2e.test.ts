import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "../../src/infra/database/database";
import {
	aspirationCategories,
	aspirations,
	users,
} from "../../src/infra/database/schema";
import { AuthService } from "../../src/modules/auth/service";
import {
	ADMIN_COOKIE,
	cleanupRun,
	RUN_ID,
	SETUP_TIMEOUT_MS,
	WEB_COOKIE,
} from "../support/db";
import { call, cookieFrom } from "../support/http";

const PASSWORD = "correct-horse-battery";
const emailFor = (label: string) => `e2e-life-${label}-${RUN_ID}@example.com`;

let learnerCookie: string;
let adminCookie: string;
let categoryId: string;
let aspirationId: string;
let learnerId: string;

beforeAll(async () => {
	const passwordHash = await Bun.password.hash(PASSWORD);
	const [learner, admin] = await db
		.insert(users)
		.values([
			{ email: emailFor("learner"), name: "Mahasiswa Life", role: "user", passwordHash },
			{ email: emailFor("admin"), name: "Admin Life", role: "admin", passwordHash },
		])
		.returning({ id: users.id });
	learnerId = learner.id;

	learnerCookie = `${WEB_COOKIE}=${await AuthService.createSession("web", learner.id, true)}`;
	adminCookie = `${ADMIN_COOKIE}=${await AuthService.createSession("admin", admin.id, true)}`;

	const [category] = await db
		.insert(aspirationCategories)
		.values({ name: `Fasilitas ${RUN_ID}`, slug: `fasilitas-life-${RUN_ID}`, active: true })
		.returning({ id: aspirationCategories.id });
	categoryId = category.id;
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("journey: submit an aspiration with a file", () => {
	test("submit, upload to the presigned URL, confirm, and see it under mine", async () => {
		const submit = await call("POST", "/aspirations", {
			body: {
				title: "Lampu koridor mati",
				description: "Lampu di koridor lantai dua mati sejak Senin.",
				categoryId,
				attachments: [{ name: "foto.png", type: "image/png", size: 4 }],
				declaration: true,
			},
			cookie: learnerCookie,
		});
		expect(submit.status).toBe(201);
		const body = (await submit.json()) as {
			aspiration: { id: string; handlingStatus: string };
			uploads: { attachmentId: string; url: string }[];
		};
		aspirationId = body.aspiration.id;
		expect(body.aspiration.handlingStatus).toBe("accepted");

		const upload = await fetch(body.uploads[0].url, {
			method: "PUT",
			headers: { "content-type": "image/png" },
			body: new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
		});
		expect(upload.ok).toBe(true);

		const confirm = await call(
			"POST",
			`/aspirations/attachments/${body.uploads[0].attachmentId}/confirm`,
			{ cookie: learnerCookie },
		);
		expect(confirm.status).toBe(204);

		const mine = await call("GET", "/aspirations/mine", { cookie: learnerCookie });
		const list = (await mine.json()) as {
			id: string;
			attachments: { name: string }[];
		}[];
		const item = list.find((entry) => entry.id === aspirationId);
		expect(item?.attachments.map((file) => file.name)).toEqual(["foto.png"]);
	}, 30_000);
});

describe("journey: admin triage and official response", () => {
	test("moves through statuses, records history, and publishes the response", async () => {
		for (const handlingStatus of ["under_review", "in_progress", "completed"]) {
			const res = await call("PATCH", `/admin/aspirations/${aspirationId}/handling`, {
				body: { handlingStatus },
				cookie: adminCookie,
			});
			expect(res.status).toBe(204);
		}

		const respond = await call("PUT", `/admin/aspirations/${aspirationId}/response`, {
			body: { text: "Perbaikan selesai pada hari Jumat." },
			cookie: adminCookie,
		});
		expect(respond.status).toBe(204);

		const mine = await call("GET", "/aspirations/mine", { cookie: learnerCookie });
		const item = ((await mine.json()) as { id: string; handlingStatus: string }[]).find(
			(entry) => entry.id === aspirationId,
		);
		expect(item?.handlingStatus).toBe("completed");

		const detail = await call("GET", `/aspirations/${aspirationId}`);
		const body = (await detail.json()) as {
			officialResponse: string;
			timeline: { handlingStatus: string | null; officialResponse: string | null }[];
		};
		expect(body.officialResponse).toBe("Perbaikan selesai pada hari Jumat.");
		expect(body.timeline.map((step) => step.handlingStatus)).toEqual(
			expect.arrayContaining(["under_review", "in_progress", "completed"]),
		);
	}, 30_000);
});

describe("journey: rejection", () => {
	let rejectedId: string;

	beforeAll(async () => {
		const [row] = await db
			.insert(aspirations)
			.values({
				userId: learnerId,
				categoryId,
				title: "Permintaan di luar wewenang",
				description: "Akan ditolak.",
				publishedAt: new Date(),
			})
			.returning({ id: aspirations.id });
		rejectedId = row.id;
	});

	test("the owner sees the rejection reason; public views hide the aspiration", async () => {
		const reject = await call("POST", `/admin/aspirations/${rejectedId}/reject`, {
			body: { reason: "Di luar kewenangan kampus." },
			cookie: adminCookie,
		});
		expect(reject.status).toBe(204);

		const mine = await call("GET", "/aspirations/mine", { cookie: learnerCookie });
		const item = ((await mine.json()) as {
			id: string;
			handlingStatus: string;
			rejectionReason: string;
		}[]).find((entry) => entry.id === rejectedId);
		expect(item?.handlingStatus).toBe("rejected");
		expect(item?.rejectionReason).toBe("Di luar kewenangan kampus.");

		const publicDetail = await call("GET", `/aspirations/${rejectedId}`);
		expect(publicDetail.status).toBe(404);
	});
});

describe("journey: anonymous submission", () => {
	test("hides the author in public views but keeps it in the owner's list", async () => {
		const submit = await call("POST", "/aspirations", {
			body: {
				title: "Laporan anonim",
				description: "Ingin tetap anonim.",
				categoryId,
				isAnonymous: true,
				attachments: [],
				declaration: true,
			},
			cookie: learnerCookie,
		});
		const anonId = ((await submit.json()) as { aspiration: { id: string } }).aspiration.id;

		const detail = await call("GET", `/aspirations/${anonId}`);
		const body = (await detail.json()) as { author: { name: string | null } };
		expect(body.author.name).toBeNull();

		const mine = await call("GET", "/aspirations/mine", { cookie: learnerCookie });
		const item = ((await mine.json()) as { id: string; isAnonymous: boolean }[]).find(
			(entry) => entry.id === anonId,
		);
		expect(item?.isAnonymous).toBe(true);

		const [row] = await db
			.select({ isAnonymous: aspirations.isAnonymous })
			.from(aspirations)
			.where(eq(aspirations.id, anonId));
		expect(row.isAnonymous).toBe(true);
	}, 30_000);
});
