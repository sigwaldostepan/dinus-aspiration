import { afterAll, describe, expect, test } from "bun:test";
import { inArray } from "drizzle-orm";
import { app } from "../../app";
import { db } from "../../infra/database/database";
import { rateLimits, users } from "../../infra/database/schema";

const PASSWORD = "correct-horse-battery";
const RUN_ID = crypto.randomUUID().slice(0, 8);
const emailFor = (label: string) => `e2e-register-${label}-${RUN_ID}@example.com`;

const RUN_IP = `198.51.100.${Math.floor(Math.random() * 250) + 1}`;
const LIMIT_IP = `203.0.113.${Math.floor(Math.random() * 250) + 1}`;
const WEB_COOKIE = "dinus_aspiration_session";

const newEmail = emailFor("new");
const takenEmail = emailFor("taken");
const roleEmail = emailFor("role");
const limitEmails = [0, 1, 2, 3, 4, 5].map((i) => emailFor(`limit-${i}`));

function post(path: string, body: unknown, ip = RUN_IP) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				"x-nf-client-connection-ip": ip,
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

afterAll(async () => {
	await db
		.delete(users)
		.where(inArray(users.email, [newEmail, takenEmail, roleEmail, ...limitEmails]));
	await db
		.delete(rateLimits)
		.where(inArray(rateLimits.key, [`register:${RUN_IP}`, `register:${LIMIT_IP}`]));
});

describe("POST /auth/register (e2e)", () => {
	test("valid payload creates a user, sets a session cookie, and returns 201", async () => {
		const res = await post("/auth/register", {
			name: "  Budi Santoso  ",
			email: newEmail.toUpperCase(),
			password: PASSWORD,
		});

		expect(res.status).toBe(201);
		const body = (await res.json()) as { user: { name: string; email: string; role: string } };
		expect(body.user.name).toBe("Budi Santoso");
		expect(body.user.email).toBe(newEmail);
		expect(body.user.role).toBe("user");

		const cookie = sessionCookie(res, WEB_COOKIE);
		expect(cookie).toBeDefined();

		const me = await get("/auth/me", cookie);
		expect(me.status).toBe(200);
	});

	test("the new account can log in with the same password", async () => {
		const res = await post("/auth/login", { email: newEmail, password: PASSWORD });
		expect(res.status).toBe(200);
	});

	test("registering an email that already exists returns 409", async () => {
		await db.insert(users).values({
			email: takenEmail,
			name: "Taken",
			role: "user",
			passwordHash: await Bun.password.hash(PASSWORD),
		});

		const res = await post("/auth/register", {
			name: "Someone Else",
			email: takenEmail.toUpperCase(),
			password: PASSWORD,
		});

		expect(res.status).toBe(409);
		expect(sessionCookie(res, WEB_COOKIE)).toBeUndefined();
		expect(await res.json()).toEqual({ message: "Email sudah terdaftar." });
	});

	test("a role field in the body is ignored and the account is a user", async () => {
		const res = await post("/auth/register", {
			name: "Sneaky",
			email: roleEmail,
			password: PASSWORD,
			role: "admin",
		});

		expect(res.status).toBe(201);
		const body = (await res.json()) as { user: { role: string } };
		expect(body.user.role).toBe("user");
	});

	test("a password shorter than 8 characters is rejected by validation", async () => {
		const res = await post("/auth/register", {
			name: "Short",
			email: emailFor("short"),
			password: "1234567",
		});
		expect(res.status).toBe(422);
	});

	test("an invalid email is rejected by validation", async () => {
		const res = await post("/auth/register", {
			name: "Bad Email",
			email: "not-an-email",
			password: PASSWORD,
		});
		expect(res.status).toBe(422);
	});

	test("a whitespace-only name is rejected by validation", async () => {
		const res = await post("/auth/register", {
			name: "   ",
			email: emailFor("blank"),
			password: PASSWORD,
		});
		expect(res.status).toBe(422);
	});

	test("the admin auth prefix does not expose register", async () => {
		const res = await app.handle(
			new Request("http://localhost/admin/auth/register", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					name: "Admin",
					email: emailFor("adminroute"),
					password: PASSWORD,
				}),
			}),
		);
		expect(res.status).toBe(404);
	});

	test("the sixth registration from one IP within the window returns 429", async () => {
		const statuses: number[] = [];

		for (const email of limitEmails) {
			const res = await post(
				"/auth/register",
				{ name: "Limited", email, password: PASSWORD },
				LIMIT_IP,
			);
			statuses.push(res.status);
		}

		expect(statuses.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
		expect(statuses[5]).toBe(429);
	}, 15_000);
});
