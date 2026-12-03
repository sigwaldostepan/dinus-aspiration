import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "../../src/infra/database/database";
import { users } from "../../src/infra/database/schema";
import { adminAuth, auth } from "../../src/modules/auth";
import { cleanupRun, RUN_ID, SETUP_TIMEOUT_MS, WEB_COOKIE } from "../support/db";

const PASSWORD = "correct-horse-battery";
const app = new Elysia().use(auth).use(adminAuth);

const emailFor = (label: string) => `${label}-${RUN_ID}@example.com`;
const userEmail = emailFor("auth-user");
const lockedEmail = emailFor("auth-locked");

// Own client IP so this suite's register attempts don't share a rate-limit bucket with the e2e journeys.
const CLIENT_IP = `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

function post(path: string, body: unknown, c?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				"x-forwarded-for": CLIENT_IP,
				...(c ? { cookie: c } : {}),
			},
			body: JSON.stringify(body),
		}),
	);
}

function get(path: string, c?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			headers: c ? { cookie: c } : {},
		}),
	);
}

function cookieFrom(res: Response, name: string) {
	const header = res.headers.getSetCookie().find((c) => c.startsWith(`${name}=`));
	return header?.split(";")[0];
}

beforeAll(async () => {
	const passwordHash = await Bun.password.hash(PASSWORD);
	await db.insert(users).values([
		{ email: userEmail, name: "Auth User", role: "user", passwordHash },
		{ email: lockedEmail, name: "Locked User", role: "user", passwordHash },
		{ email: emailFor("auth-admin"), name: "Auth Admin", role: "admin", passwordHash },
	]);
}, SETUP_TIMEOUT_MS);

afterAll(cleanupRun, SETUP_TIMEOUT_MS);

describe("POST /auth/login", () => {
	test("sets a session cookie for valid credentials", async () => {
		const res = await post("/auth/login", { email: userEmail, password: PASSWORD });

		expect(res.status).toBe(200);
		expect(((await res.json()) as { user: { email: string } }).user.email).toBe(userEmail);
		expect(cookieFrom(res, WEB_COOKIE)).toBeDefined();
	});

	test("matches the email case-insensitively", async () => {
		const res = await post("/auth/login", {
			email: userEmail.toUpperCase(),
			password: PASSWORD,
		});
		expect(res.status).toBe(200);
	});

	test("returns the same 401 for a wrong password and an unknown email", async () => {
		const wrong = await post("/auth/login", { email: userEmail, password: "nope-nope" });
		const unknown = await post("/auth/login", {
			email: emailFor("nobody"),
			password: PASSWORD,
		});

		expect(wrong.status).toBe(401);
		expect(unknown.status).toBe(401);
		expect(await wrong.json()).toEqual(await unknown.json());
	});

	test("rejects a web login for an admin account", async () => {
		const res = await post("/auth/login", {
			email: emailFor("auth-admin"),
			password: PASSWORD,
		});
		expect(res.status).toBe(401);
	});

	test("rejects an admin login for a regular user", async () => {
		const res = await post("/admin/auth/login", { email: userEmail, password: PASSWORD });
		expect(res.status).toBe(401);
		expect(cookieFrom(res, "dinus_aspiration_admin_session")).toBeUndefined();
	});

	test("returns 422 for a malformed email", async () => {
		const res = await post("/auth/login", { email: "not-an-email", password: PASSWORD });
		expect(res.status).toBe(422);
	});

	test("locks the account after five failures, even for the right password", async () => {
		for (let i = 0; i < 5; i++) {
			const res = await post("/auth/login", { email: lockedEmail, password: "wrong" });
			expect(res.status).toBe(401);
		}

		const locked = await post("/auth/login", { email: lockedEmail, password: PASSWORD });
		expect(locked.status).toBe(429);
		expect(cookieFrom(locked, WEB_COOKIE)).toBeUndefined();

		const [row] = await db.select().from(users).where(eq(users.email, lockedEmail));
		expect(row.lockedUntil).not.toBeNull();
	}, 15_000);
});

describe("GET /auth/me and POST /auth/logout", () => {
	test("resolves the user from the session cookie", async () => {
		const login = await post("/auth/login", { email: userEmail, password: PASSWORD });
		const me = await get("/auth/me", cookieFrom(login, WEB_COOKIE));

		expect(me.status).toBe(200);
		expect(((await me.json()) as { user: { email: string } }).user.email).toBe(userEmail);
	});

	test("returns 401 without a cookie", async () => {
		const res = await get("/auth/me");
		expect(res.status).toBe(401);
		expect(await res.json()).toEqual({ message: "Belum masuk." });
	});

	test("logout invalidates the session", async () => {
		const login = await post("/auth/login", { email: userEmail, password: PASSWORD });
		const cookie = cookieFrom(login, WEB_COOKIE);

		const logout = await post("/auth/logout", {}, cookie);
		expect(logout.status).toBe(204);

		const me = await get("/auth/me", cookie);
		expect(me.status).toBe(401);
	});
});

describe("POST /auth/register", () => {
	test("creates the user and signs them in", async () => {
		const email = emailFor("auth-new");
		const res = await post("/auth/register", {
			name: "Pengguna Baru",
			email,
			password: "kata-sandi-baru",
		});

		expect(res.status).toBe(201);
		expect(cookieFrom(res, WEB_COOKIE)).toBeDefined();
		expect(((await res.json()) as { user: { role: string } }).user.role).toBe("user");
	});

	test("returns 409 when the email is already registered", async () => {
		const res = await post("/auth/register", {
			name: "Duplikat",
			email: userEmail,
			password: "kata-sandi-baru",
		});
		expect(res.status).toBe(409);
	});

	test("returns 422 when the password is shorter than eight characters", async () => {
		const res = await post("/auth/register", {
			name: "Pendek",
			email: emailFor("auth-short"),
			password: "pendek",
		});
		expect(res.status).toBe(422);
	});
});
