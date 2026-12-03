import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import { AuthRepository } from "./repository";
import { AuthService } from "./service";
import { hashToken, ttlFor } from "./token";

afterEach(() => {
	mock.restore();
});

const PASSWORD = "correct-horse-battery";
const HOUR = 60 * 60 * 1000;

const user = {
	id: "user-1",
	name: "Mahasiswa",
	email: "mahasiswa@example.com",
	role: "user" as "user" | "admin",
	passwordHash: "",
	failedAttempts: 0,
	lockedUntil: null as Date | null,
};

let passwordHash: string;
const userWithHash = (overrides: Partial<typeof user> = {}) => ({
	...user,
	passwordHash,
	...overrides,
});

passwordHash = await Bun.password.hash(PASSWORD);

describe("AuthService.register", () => {
	test("trims the name, lowercases the email, hashes the password, and signs in on web", async () => {
		const createUser = spyOn(AuthRepository, "createUser").mockResolvedValue({
			id: "user-1",
			name: "Mahasiswa",
			email: "mahasiswa@example.com",
			role: "user",
		} as never);
		spyOn(AuthRepository, "hitRateLimit").mockResolvedValue(1);
		const createSession = spyOn(AuthRepository, "createSession").mockResolvedValue();

		const result = await AuthService.register(
			{ name: "  Mahasiswa  ", email: "  Mahasiswa@Example.com ", password: PASSWORD },
			"203.0.113.5",
		);

		const created = createUser.mock.calls[0][0];
		expect(created).toMatchObject({
			name: "Mahasiswa",
			email: "mahasiswa@example.com",
			role: "user",
		});
		expect(created.passwordHash).not.toBe(PASSWORD);
		expect(await Bun.password.verify(PASSWORD, created.passwordHash)).toBe(true);
		expect(createSession).toHaveBeenCalledWith(
			expect.objectContaining({ userId: "user-1", app: "web", remember: true }),
		);
		expect(result.user).toEqual({
			id: "user-1",
			name: "Mahasiswa",
			email: "mahasiswa@example.com",
			role: "user",
		});
		expect(typeof result.token).toBe("string");
	});

	test("rate-limits registration per IP and throws 429 after 5 attempts in the window", async () => {
		spyOn(AuthRepository, "hitRateLimit").mockResolvedValue(6);
		const createUser = spyOn(AuthRepository, "createUser");

		await expect(
			AuthService.register({ name: "A", email: "a@example.com", password: PASSWORD }, "203.0.113.5"),
		).rejects.toMatchObject({ code: 429 });
		expect(createUser).not.toHaveBeenCalled();
	});

	test("keys the rate limit on the client IP", async () => {
		const hit = spyOn(AuthRepository, "hitRateLimit").mockResolvedValue(1);
		spyOn(AuthRepository, "createUser").mockResolvedValue({ id: "u", name: "A", email: "a@example.com", role: "user" } as never);
		spyOn(AuthRepository, "createSession").mockResolvedValue();

		await AuthService.register({ name: "A", email: "a@example.com", password: PASSWORD }, "198.51.100.7");

		expect(hit).toHaveBeenCalledWith("register:198.51.100.7", 60 * 60 * 1000);
	});

	test("throws 409 when the email is already registered", async () => {
		spyOn(AuthRepository, "hitRateLimit").mockResolvedValue(1);
		spyOn(AuthRepository, "createUser").mockResolvedValue(undefined as never);
		const createSession = spyOn(AuthRepository, "createSession");

		await expect(
			AuthService.register({ name: "A", email: "a@example.com", password: PASSWORD }, "ip"),
		).rejects.toMatchObject({ code: 409, response: { message: "Email sudah terdaftar." } });
		expect(createSession).not.toHaveBeenCalled();
	});
});

describe("AuthService.login", () => {
	test("returns a token and the user, clears failures, and cleans up expired rows", async () => {
		spyOn(AuthRepository, "findUserByEmail").mockResolvedValue(userWithHash() as never);
		const clear = spyOn(AuthRepository, "clearFailures").mockResolvedValue();
		const cleanup = spyOn(AuthRepository, "deleteExpired").mockResolvedValue();
		const createSession = spyOn(AuthRepository, "createSession").mockResolvedValue();

		const result = await AuthService.login("web", {
			email: "  Mahasiswa@Example.com ",
			password: PASSWORD,
		});

		expect(AuthRepository.findUserByEmail).toBeDefined();
		expect(clear).toHaveBeenCalledWith("user-1");
		expect(cleanup).toHaveBeenCalled();
		expect(createSession).toHaveBeenCalledWith(
			expect.objectContaining({ userId: "user-1", app: "web", remember: true }),
		);
		expect(result.user).toEqual({
			id: "user-1",
			name: "Mahasiswa",
			email: "mahasiswa@example.com",
			role: "user",
		});
	});

	test("looks up the account with a trimmed, lowercased email", async () => {
		const find = spyOn(AuthRepository, "findUserByEmail").mockResolvedValue(undefined as never);

		await AuthService.login("web", { email: " A@Example.COM ", password: PASSWORD }).catch(() => {});

		expect(find).toHaveBeenCalledWith("a@example.com");
	});

	test("throws 401 for an unknown email without revealing it", async () => {
		spyOn(AuthRepository, "findUserByEmail").mockResolvedValue(undefined as never);
		const record = spyOn(AuthRepository, "recordFailure");

		await expect(
			AuthService.login("web", { email: "nobody@example.com", password: PASSWORD }),
		).rejects.toMatchObject({
			code: 401,
			response: { message: "Email atau kata sandi salah." },
		});
		expect(record).not.toHaveBeenCalled();
	});

	test("records a failed attempt and throws 401 for a wrong password", async () => {
		spyOn(AuthRepository, "findUserByEmail").mockResolvedValue(
			userWithHash({ failedAttempts: 1 }) as never,
		);
		const record = spyOn(AuthRepository, "recordFailure").mockResolvedValue();

		await expect(
			AuthService.login("web", { email: user.email, password: "wrong-password" }),
		).rejects.toMatchObject({ code: 401 });
		expect(record).toHaveBeenCalledWith("user-1", 2, null);
	});

	test("locks the account for 15 minutes on the 5th consecutive failure", async () => {
		spyOn(AuthRepository, "findUserByEmail").mockResolvedValue(
			userWithHash({ failedAttempts: 4 }) as never,
		);
		const record = spyOn(AuthRepository, "recordFailure").mockResolvedValue();
		const before = Date.now();

		await expect(
			AuthService.login("web", { email: user.email, password: "wrong-password" }),
		).rejects.toMatchObject({ code: 401 });

		const [, failures, lockedUntil] = record.mock.calls[0];
		expect(failures).toBe(0);
		expect(lockedUntil).toBeInstanceOf(Date);
		const lockMs = (lockedUntil as Date).getTime() - before;
		expect(lockMs).toBeGreaterThanOrEqual(15 * 60 * 1000 - 1000);
		expect(lockMs).toBeLessThanOrEqual(15 * 60 * 1000 + 1000);
	});

	test("refuses login with 429 while the account is still locked, even with the right password", async () => {
		spyOn(AuthRepository, "findUserByEmail").mockResolvedValue(
			userWithHash({ lockedUntil: new Date(Date.now() + HOUR) }) as never,
		);
		const clear = spyOn(AuthRepository, "clearFailures");

		await expect(
			AuthService.login("web", { email: user.email, password: PASSWORD }),
		).rejects.toMatchObject({ code: 429 });
		expect(clear).not.toHaveBeenCalled();
	});

	test("allows login once a lock has expired", async () => {
		spyOn(AuthRepository, "findUserByEmail").mockResolvedValue(
			userWithHash({ lockedUntil: new Date(Date.now() - 1000) }) as never,
		);
		spyOn(AuthRepository, "clearFailures").mockResolvedValue();
		spyOn(AuthRepository, "deleteExpired").mockResolvedValue();
		spyOn(AuthRepository, "createSession").mockResolvedValue();

		const result = await AuthService.login("web", { email: user.email, password: PASSWORD });

		expect(result.user.id).toBe("user-1");
	});

	test("rejects a user signing in to the admin app with a 401, without revealing the role", async () => {
		spyOn(AuthRepository, "findUserByEmail").mockResolvedValue(userWithHash() as never);
		const createSession = spyOn(AuthRepository, "createSession");

		await expect(
			AuthService.login("admin", { email: user.email, password: PASSWORD }),
		).rejects.toMatchObject({
			code: 401,
			response: { message: "Email atau kata sandi salah." },
		});
		expect(createSession).not.toHaveBeenCalled();
	});

	test("creates an admin session on the admin app for an admin account", async () => {
		spyOn(AuthRepository, "findUserByEmail").mockResolvedValue(
			userWithHash({ role: "admin" }) as never,
		);
		spyOn(AuthRepository, "clearFailures").mockResolvedValue();
		spyOn(AuthRepository, "deleteExpired").mockResolvedValue();
		const createSession = spyOn(AuthRepository, "createSession").mockResolvedValue();

		await AuthService.login("admin", { email: user.email, password: PASSWORD, remember: false });

		expect(createSession).toHaveBeenCalledWith(
			expect.objectContaining({ app: "admin", remember: false }),
		);
	});
});

describe("AuthService.resolve", () => {
	const session = (overrides: Record<string, unknown> = {}) => ({
		session: {
			id: "s-1",
			app: "web",
			remember: true,
			expiresAt: new Date(Date.now() + ttlFor("web") - 1000),
			...overrides,
		},
		user: { id: "user-1", name: "Mahasiswa", email: "m@example.com", role: "user" },
	});

	test("returns null when there is no token", async () => {
		const find = spyOn(AuthRepository, "findSession");

		expect(await AuthService.resolve("web", undefined)).toBeNull();
		expect(find).not.toHaveBeenCalled();
	});

	test("looks the session up by the hash of the token, never the raw token", async () => {
		const find = spyOn(AuthRepository, "findSession").mockResolvedValue(undefined as never);

		await AuthService.resolve("web", "raw-token");

		expect(find).toHaveBeenCalledWith(hashToken("raw-token"));
	});

	test("returns null for a session that belongs to the other app", async () => {
		spyOn(AuthRepository, "findSession").mockResolvedValue(session({ app: "admin" }) as never);

		expect(await AuthService.resolve("web", "token")).toBeNull();
	});

	test("deletes and returns null for an expired session", async () => {
		spyOn(AuthRepository, "findSession").mockResolvedValue(
			session({ expiresAt: new Date(Date.now() - 1000) }) as never,
		);
		const remove = spyOn(AuthRepository, "deleteSession").mockResolvedValue();

		expect(await AuthService.resolve("web", "token")).toBeNull();
		expect(remove).toHaveBeenCalledWith("s-1");
	});

	test("returns the user without extending when the session is not in its last half", async () => {
		spyOn(AuthRepository, "findSession").mockResolvedValue(session() as never);
		const extend = spyOn(AuthRepository, "extendSession");

		const result = await AuthService.resolve("web", "token");

		expect(extend).not.toHaveBeenCalled();
		expect(result).toMatchObject({
			user: { id: "user-1" },
			expiresAt: null,
			remember: true,
		});
	});

	test("slides a web session in its last half and returns the new expiry", async () => {
		spyOn(AuthRepository, "findSession").mockResolvedValue(
			session({ expiresAt: new Date(Date.now() + HOUR) }) as never,
		);
		const extend = spyOn(AuthRepository, "extendSession").mockResolvedValue();

		const result = await AuthService.resolve("web", "token");

		expect(extend).toHaveBeenCalledWith("s-1", expect.any(Date));
		const newExpiry = extend.mock.calls[0][1] as Date;
		expect(newExpiry.getTime() - Date.now()).toBeGreaterThan(ttlFor("web") - 5000);
		expect(result).toMatchObject({ expiresAt: newExpiry, remember: true });
	});

	test("never slides an admin session", async () => {
		spyOn(AuthRepository, "findSession").mockResolvedValue(
			session({ app: "admin", expiresAt: new Date(Date.now() + 60_000) }) as never,
		);
		const extend = spyOn(AuthRepository, "extendSession");

		const result = await AuthService.resolve("admin", "token");

		expect(extend).not.toHaveBeenCalled();
		expect(result).toMatchObject({ expiresAt: null });
	});
});

describe("AuthService.logout", () => {
	test("deletes the session by the hash of the token", async () => {
		const remove = spyOn(AuthRepository, "deleteSessionByHash").mockResolvedValue();

		await AuthService.logout("raw-token");

		expect(remove).toHaveBeenCalledWith(hashToken("raw-token"));
	});

	test("does nothing when there is no token", async () => {
		const remove = spyOn(AuthRepository, "deleteSessionByHash");

		await AuthService.logout(undefined);

		expect(remove).not.toHaveBeenCalled();
	});
});

describe("AuthService.createSession", () => {
	test("stores only the hash of the token and returns the raw token", async () => {
		const create = spyOn(AuthRepository, "createSession").mockResolvedValue();

		const token = await AuthService.createSession("admin", "user-1", false);

		expect(create).toHaveBeenCalledWith({
			userId: "user-1",
			app: "admin",
			tokenHash: hashToken(token),
			remember: false,
			expiresAt: expect.any(Date),
		});
		expect(create.mock.calls[0][0].tokenHash).not.toBe(token);
	});
});
