import { status } from "elysia";
import type { AuthUser, LoginInput } from "./model";
import { AuthRepository } from "./repository";
import {
	createToken,
	hashToken,
	shouldSlide,
	ttlFor,
	type SessionApp,
} from "./token";

const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;

const INVALID_CREDENTIALS = { message: "Email atau kata sandi salah." } as const;
const TOO_MANY_ATTEMPTS = {
	message: "Terlalu banyak percobaan. Coba lagi nanti.",
} as const;

let dummyHash: string | undefined;

// Same work as a real verify, so a missing account is not detectable by timing.
async function verifyDummy(password: string) {
	dummyHash ??= await Bun.password.hash("dinus-aspiration-timing-only");
	await Bun.password.verify(password, dummyHash).catch(() => false);
}

function toUser(user: {
	id: string;
	name: string;
	email: string;
	role: "user" | "admin";
}): AuthUser {
	return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export abstract class AuthService {
	static async login(app: SessionApp, input: LoginInput) {
		const email = input.email.trim().toLowerCase();
		const user = await AuthRepository.findUserByEmail(email);

		if (!user) {
			await verifyDummy(input.password);
			throw status(401, INVALID_CREDENTIALS);
		}

		const now = new Date();
		if (user.lockedUntil && user.lockedUntil > now)
			throw status(429, TOO_MANY_ATTEMPTS);

		const valid = await Bun.password
			.verify(input.password, user.passwordHash)
			.catch(() => false);

		if (!valid) {
			const attempts = user.failedAttempts + 1;
			const locked = attempts >= MAX_FAILURES;
			await AuthRepository.recordFailure(
				user.id,
				locked ? 0 : attempts,
				locked ? new Date(now.getTime() + LOCK_MS) : null,
			);
			throw status(401, INVALID_CREDENTIALS);
		}

		// Checked after the password so a wrong-role login cannot reveal the role.
		if (user.role !== (app === "admin" ? "admin" : "user"))
			throw status(401, INVALID_CREDENTIALS);

		await AuthRepository.clearFailures(user.id);
		await AuthRepository.deleteExpired();

		const token = createToken();
		const remember = input.remember ?? true;

		await AuthRepository.createSession({
			userId: user.id,
			app,
			tokenHash: hashToken(token),
			remember,
			expiresAt: new Date(now.getTime() + ttlFor(app)),
		});

		return { token, user: toUser(user) };
	}

	static async resolve(app: SessionApp, token: string | undefined) {
		if (!token) return null;

		const row = await AuthRepository.findSession(hashToken(token));
		if (!row || row.session.app !== app) return null;

		const now = new Date();
		if (row.session.expiresAt <= now) {
			await AuthRepository.deleteSession(row.session.id);
			return null;
		}

		if (shouldSlide(app, row.session.expiresAt, now)) {
			const expiresAt = new Date(now.getTime() + ttlFor(app));
			await AuthRepository.extendSession(row.session.id, expiresAt);
			return {
				user: toUser(row.user),
				expiresAt,
				remember: row.session.remember,
			};
		}

		return {
			user: toUser(row.user),
			expiresAt: null,
			remember: row.session.remember,
		};
	}

	static async logout(token: string | undefined) {
		if (!token) return;
		await AuthRepository.deleteSessionByHash(hashToken(token));
	}
}
