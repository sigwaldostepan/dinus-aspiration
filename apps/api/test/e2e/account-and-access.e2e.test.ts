import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "../../src/infra/database/database";
import { users } from "../../src/infra/database/schema";
import { AuthService } from "../../src/modules/auth/service";
import {
	ADMIN_COOKIE,
	cleanupRun,
	RUN_ID,
	SETUP_TIMEOUT_MS,
	WEB_COOKIE,
} from "../support/db";
import { cookieFrom, call } from "../support/http";

const PASSWORD = "correct-horse-battery";
const emailFor = (label: string) => `e2e-${label}-${RUN_ID}@example.com`;

let learnerCookie: string;
let adminCookie: string;

beforeAll(async () => {
	const passwordHash = await Bun.password.hash(PASSWORD);
	const [admin] = await db
		.insert(users)
		.values({
			email: emailFor("admin"),
			name: `Admin ${RUN_ID}`,
			role: "admin",
			passwordHash,
		})
		.returning({ id: users.id });
	adminCookie = `${ADMIN_COOKIE}=${await AuthService.createSession("admin", admin.id, true)}`;
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("journey: account lifecycle", () => {
	test("register, read the session, log out, and lose access", async () => {
		const register = await call("POST", "/auth/register", {
			body: {
				name: "Mahasiswa E2E",
				email: emailFor("learner"),
				password: "kata-sandi-e2e",
			},
		});
		expect(register.status).toBe(201);
		learnerCookie = cookieFrom(register, WEB_COOKIE)!;
		expect(learnerCookie).toBeDefined();

		const me = await call("GET", "/auth/me", { cookie: learnerCookie });
		expect(me.status).toBe(200);
		expect(((await me.json()) as { user: { email: string } }).user.email).toBe(
			emailFor("learner"),
		);

		const logout = await call("POST", "/auth/logout", {
			body: {},
			cookie: learnerCookie,
		});
		expect(logout.status).toBe(204);

		const after = await call("GET", "/auth/me", { cookie: learnerCookie });
		expect(after.status).toBe(401);
	});
});

describe("journey: brute-force lockout", () => {
	// Inserted directly: /auth/register is rate-limited per IP and would fail in a shared test run.
	beforeAll(async () => {
		await db.insert(users).values({
			email: emailFor("locked"),
			name: `Terkunci ${RUN_ID}`,
			role: "user",
			passwordHash: await Bun.password.hash(PASSWORD),
		});
	}, SETUP_TIMEOUT_MS);

	test("five wrong passwords lock the account, even for the right password", async () => {
		for (let i = 0; i < 5; i++) {
			const res = await call("POST", "/auth/login", {
				body: { email: emailFor("locked"), password: "salah-terus" },
			});
			expect(res.status).toBe(401);
		}

		const blocked = await call("POST", "/auth/login", {
			body: { email: emailFor("locked"), password: PASSWORD },
		});
		expect(blocked.status).toBe(429);
		expect(cookieFrom(blocked, WEB_COOKIE)).toBeUndefined();
	}, 15_000);
});

describe("journey: access control matrix", () => {
	test("a web session cannot reach admin routes", async () => {
		const res = await call("GET", "/admin/categories", { cookie: learnerCookie });
		expect(res.status).toBe(401);
	});

	test("an admin session cannot be used as a web session", async () => {
		const res = await call("GET", "/auth/me", { cookie: adminCookie });
		expect(res.status).toBe(401);
	});

	test("a cross-origin write is refused with 403", async () => {
		const res = await call("POST", "/auth/logout", {
			body: {},
			cookie: learnerCookie,
			origin: "https://evil.example",
		});
		expect(res.status).toBe(403);
	});
});
