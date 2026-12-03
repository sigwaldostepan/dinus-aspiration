import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { app } from "../../app";
import { db } from "../../infra/database/database";
import { users } from "../../infra/database/schema";

const PASSWORD = "correct-horse-battery";
const RUN_ID = crypto.randomUUID().slice(0, 8);
const emailFor = (label: string) => `e2e-${label}-${RUN_ID}@example.com`;

const userEmail = emailFor("user");
const adminEmail = emailFor("admin");
const lockedEmail = emailFor("locked");

const WEB_COOKIE = "dinus_aspiration_session";
const ADMIN_COOKIE = "dinus_aspiration_admin_session";

function post(path: string, body: unknown, cookie?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				...(cookie ? { cookie } : {}),
			},
			body: JSON.stringify(body),
		}),
	);
}

function get(path: string, cookie?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			headers: cookie ? { cookie } : {},
		}),
	);
}

function sessionCookie(res: Response, name: string) {
	const header = res.headers.getSetCookie().find((c) => c.startsWith(`${name}=`));
	return header?.split(";")[0];
}

beforeAll(async () => {
	const passwordHash = await Bun.password.hash(PASSWORD);
	await db.insert(users).values([
		{ email: userEmail, name: "E2E User", role: "user", passwordHash },
		{ email: adminEmail, name: "E2E Admin", role: "admin", passwordHash },
		{ email: lockedEmail, name: "E2E Locked", role: "user", passwordHash },
	]);
});

afterAll(async () => {
	await db
		.delete(users)
		.where(inArray(users.email, [userEmail, adminEmail, lockedEmail]));
});

describe("POST /auth/login (e2e)", () => {
	test("valid credentials return the user and set a session cookie", async () => {
		const res = await post("/auth/login", { email: userEmail, password: PASSWORD });

		expect(res.status).toBe(200);
		const body = (await res.json()) as { user: { email: string; role: string } };
		expect(body.user.email).toBe(userEmail);
		expect(body.user.role).toBe("user");

		const cookie = sessionCookie(res, WEB_COOKIE);
		expect(cookie).toBeDefined();
		expect(cookie?.length).toBeGreaterThan(WEB_COOKIE.length + 1);
	});

	test("the session cookie resolves the user on GET /auth/me", async () => {
		const login = await post("/auth/login", { email: userEmail, password: PASSWORD });
		const cookie = sessionCookie(login, WEB_COOKIE);

		const me = await get("/auth/me", cookie);
		expect(me.status).toBe(200);
		const body = (await me.json()) as { user: { email: string } };
		expect(body.user.email).toBe(userEmail);
	});

	test("email is matched case-insensitively", async () => {
		const res = await post("/auth/login", {
			email: userEmail.toUpperCase(),
			password: PASSWORD,
		});
		expect(res.status).toBe(200);
	});

	test("wrong password returns 401 with the generic message", async () => {
		const res = await post("/auth/login", { email: userEmail, password: "wrong-password" });

		expect(res.status).toBe(401);
		expect(sessionCookie(res, WEB_COOKIE)).toBeUndefined();
		expect(await res.json()).toEqual({ message: "Email atau kata sandi salah." });
	});

	test("unknown email returns the same 401 as a wrong password", async () => {
		const res = await post("/auth/login", {
			email: emailFor("missing"),
			password: PASSWORD,
		});

		expect(res.status).toBe(401);
		expect(await res.json()).toEqual({ message: "Email atau kata sandi salah." });
	});

	test("an admin account cannot log in through the web endpoint", async () => {
		const res = await post("/auth/login", { email: adminEmail, password: PASSWORD });

		expect(res.status).toBe(401);
		expect(sessionCookie(res, WEB_COOKIE)).toBeUndefined();
	});

	test("a regular user cannot log in through the admin endpoint", async () => {
		const res = await post("/admin/auth/login", { email: userEmail, password: PASSWORD });

		expect(res.status).toBe(401);
		expect(sessionCookie(res, ADMIN_COOKIE)).toBeUndefined();
	});

	test("admin account logs in through the admin endpoint", async () => {
		const res = await post("/admin/auth/login", { email: adminEmail, password: PASSWORD });

		expect(res.status).toBe(200);
		expect(sessionCookie(res, ADMIN_COOKIE)).toBeDefined();
	});

	test("invalid payload is rejected by validation", async () => {
		const res = await post("/auth/login", { email: "not-an-email", password: PASSWORD });
		expect(res.status).toBe(422);
	});

	test("account locks with 429 after repeated failures, even for the right password", async () => {
		for (let i = 0; i < 5; i++) {
			const res = await post("/auth/login", { email: lockedEmail, password: "wrong" });
			expect(res.status).toBe(401);
		}

		const locked = await post("/auth/login", { email: lockedEmail, password: PASSWORD });
		expect(locked.status).toBe(429);
		expect(sessionCookie(locked, WEB_COOKIE)).toBeUndefined();

		const [row] = await db.select().from(users).where(eq(users.email, lockedEmail));
		expect(row.lockedUntil).not.toBeNull();
	}, 15_000);

	test("logout invalidates the session cookie", async () => {
		const login = await post("/auth/login", { email: userEmail, password: PASSWORD });
		const cookie = sessionCookie(login, WEB_COOKIE);

		const logout = await post("/auth/logout", {}, cookie);
		expect(logout.status).toBe(204);

		const me = await get("/auth/me", cookie);
		expect(me.status).toBe(401);
	});
});
