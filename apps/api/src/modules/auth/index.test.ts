import {
	afterEach,
	beforeEach,
	describe,
	expect,
	mock,
	spyOn,
	test,
} from "bun:test";
import { Elysia, status } from "elysia";
import { env } from "../../infra/config/env";
import { adminAuth, auth } from "./index";
import { AuthService } from "./service";

const WEB_COOKIE = "dinus_aspiration_session";
const ADMIN_COOKIE = "dinus_aspiration_admin_session";
const ALLOWED_ORIGIN = env.CORS_ORIGIN[0];
const user = {
	id: "user-1",
	name: "Mahasiswa",
	email: "mahasiswa@example.com",
	role: "user" as const,
};

const app = new Elysia().use(auth).use(adminAuth);

function post(path: string, body: unknown, headers: Record<string, string> = {}) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method: "POST",
			headers: { "content-type": "application/json", ...headers },
			body: JSON.stringify(body),
		}),
	);
}

function get(path: string, headers: Record<string, string> = {}) {
	return app.handle(new Request(`http://localhost${path}`, { headers }));
}

afterEach(() => {
	mock.restore();
});

describe("POST /auth/login", () => {
	const credentials = {
		email: "mahasiswa@example.com",
		password: "correct-horse-battery",
	};

	test("returns the user and sets a session cookie that lasts 7 days by default", async () => {
		const login = spyOn(AuthService, "login").mockResolvedValue({
			token: "web-token",
			user,
		});

		const res = await post("/auth/login", credentials);

		expect(login).toHaveBeenCalledWith("web", credentials);
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ user });
		const cookie = res.headers.getSetCookie().find((c) => c.startsWith(`${WEB_COOKIE}=`));
		expect(cookie).toContain("web-token");
		expect(cookie).toContain("HttpOnly");
		expect(cookie).toContain("Max-Age=604800");
	});

	test("sets a session cookie without Max-Age when remember is false", async () => {
		spyOn(AuthService, "login").mockResolvedValue({ token: "web-token", user });

		const res = await post("/auth/login", { ...credentials, remember: false });

		const cookie = res.headers.getSetCookie().find((c) => c.startsWith(`${WEB_COOKIE}=`));
		expect(cookie).toContain("web-token");
		expect(cookie).not.toContain("Max-Age");
	});

	test("uses the admin cookie and the admin app on the admin route", async () => {
		const login = spyOn(AuthService, "login").mockResolvedValue({
			token: "admin-token",
			user: { ...user, role: "admin" },
		});

		const res = await post("/admin/auth/login", credentials);

		expect(login).toHaveBeenCalledWith("admin", credentials);
		const cookie = res.headers.getSetCookie().find((c) => c.startsWith(`${ADMIN_COOKIE}=`));
		expect(cookie).toContain("admin-token");
		expect(cookie).toContain("Max-Age=43200");
	});

	test("passes through wrong credentials as 401 and sets no cookie", async () => {
		spyOn(AuthService, "login").mockImplementation(async () => {
			throw status(401, { message: "Email atau kata sandi salah." });
		});

		const res = await post("/auth/login", credentials);

		expect(res.status).toBe(401);
		expect(res.headers.getSetCookie()).toEqual([]);
	});

	test("returns 403 for a cross-origin request from an origin not in CORS_ORIGIN", async () => {
		const login = spyOn(AuthService, "login");

		const res = await post("/auth/login", credentials, {
			origin: "https://evil.example",
		});

		expect(res.status).toBe(403);
		expect(await res.json()).toEqual({ message: "Origin tidak diizinkan." });
		expect(login).not.toHaveBeenCalled();
	});

	test("accepts a request from an allowed origin", async () => {
		spyOn(AuthService, "login").mockResolvedValue({ token: "web-token", user });

		const res = await post("/auth/login", credentials, { origin: ALLOWED_ORIGIN });

		expect(res.status).toBe(200);
	});
});

describe("POST /auth/logout", () => {
	test("revokes the session cookie token, clears the cookie and returns 204", async () => {
		const logout = spyOn(AuthService, "logout").mockResolvedValue();

		const res = await post("/auth/logout", {}, { cookie: `${WEB_COOKIE}=web-token` });

		expect(logout).toHaveBeenCalledWith("web-token");
		expect(res.status).toBe(204);
		const cookie = res.headers.getSetCookie().find((c) => c.startsWith(`${WEB_COOKIE}=`));
		expect(cookie).toBeDefined();
		expect(cookie).not.toContain("web-token");
	});

	test("still returns 204 when there is no cookie to revoke", async () => {
		const logout = spyOn(AuthService, "logout").mockResolvedValue();

		const res = await post("/auth/logout", {});

		expect(logout).toHaveBeenCalledWith(undefined);
		expect(res.status).toBe(204);
	});
});

describe("GET /auth/me", () => {
	test("returns 401 when no session cookie is sent", async () => {
		const resolve = spyOn(AuthService, "resolve").mockResolvedValue(null);

		const res = await get("/auth/me");

		expect(resolve).toHaveBeenCalledWith("web", undefined);
		expect(res.status).toBe(401);
		expect(await res.json()).toEqual({ message: "Belum masuk." });
	});

	test("returns the signed-in user without re-issuing the cookie when the session is not sliding", async () => {
		spyOn(AuthService, "resolve").mockResolvedValue({
			user,
			expiresAt: null,
			remember: true,
		});

		const res = await get("/auth/me", { cookie: `${WEB_COOKIE}=web-token` });

		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ user });
		expect(res.headers.getSetCookie()).toEqual([]);
	});

	test("re-issues the cookie when the session was slid forward", async () => {
		const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
		spyOn(AuthService, "resolve").mockResolvedValue({
			user,
			expiresAt,
			remember: true,
		});

		const res = await get("/auth/me", { cookie: `${WEB_COOKIE}=web-token` });

		const cookie = res.headers.getSetCookie().find((c) => c.startsWith(`${WEB_COOKIE}=`));
		expect(cookie).toContain("web-token");
		expect(cookie).toContain("Max-Age=604800");
	});

	test("reads the admin cookie on the admin route", async () => {
		const resolve = spyOn(AuthService, "resolve").mockResolvedValue({
			user: { ...user, role: "admin" },
			expiresAt: null,
			remember: true,
		});

		const res = await get("/admin/auth/me", { cookie: `${ADMIN_COOKIE}=admin-token` });

		expect(resolve).toHaveBeenCalledWith("admin", "admin-token");
		expect(res.status).toBe(200);
	});
});

describe("POST /auth/register", () => {
	const input = {
		name: "Mahasiswa",
		email: "mahasiswa@example.com",
		password: "correct-horse-battery",
	};

	test("creates the account, signs it in and returns 201 with a 7 day cookie", async () => {
		const register = spyOn(AuthService, "register").mockResolvedValue({
			token: "web-token",
			user,
		});

		const res = await post("/auth/register", input, {
			"x-forwarded-for": "203.0.113.5, 10.0.0.1",
		});

		expect(register).toHaveBeenCalledWith(input, "203.0.113.5");
		expect(res.status).toBe(201);
		expect(await res.json()).toEqual({ user });
		const cookie = res.headers.getSetCookie().find((c) => c.startsWith(`${WEB_COOKIE}=`));
		expect(cookie).toContain("web-token");
		expect(cookie).toContain("Max-Age=604800");
	});

	test("prefers the Netlify client IP header over x-forwarded-for", async () => {
		const register = spyOn(AuthService, "register").mockResolvedValue({
			token: "web-token",
			user,
		});

		await post("/auth/register", input, {
			"x-nf-client-connection-ip": "198.51.100.7",
			"x-forwarded-for": "203.0.113.5",
		});

		expect(register).toHaveBeenCalledWith(input, "198.51.100.7");
	});

	test("uses 'unknown' as the rate-limit key when no client IP is sent", async () => {
		const register = spyOn(AuthService, "register").mockResolvedValue({
			token: "web-token",
			user,
		});

		await post("/auth/register", input);

		expect(register).toHaveBeenCalledWith(input, "unknown");
	});

	test("passes through a taken email as 409", async () => {
		spyOn(AuthService, "register").mockImplementation(async () => {
			throw status(409, { message: "Email sudah terdaftar." });
		});

		const res = await post("/auth/register", input);

		expect(res.status).toBe(409);
	});

	test("rejects a password shorter than 8 characters with 422", async () => {
		const register = spyOn(AuthService, "register");

		const res = await post("/auth/register", { ...input, password: "pendek" });

		expect(res.status).toBe(422);
		expect(register).not.toHaveBeenCalled();
	});
});
