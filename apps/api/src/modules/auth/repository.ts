import { eq, lt, sql } from "drizzle-orm";
import { db } from "../../infra/database/database";
import { rateLimits, sessions, users } from "../../infra/database/schema";
import type { SessionApp } from "./token";

export abstract class AuthRepository {
	static findUserByEmail(email: string) {
		return db.query.users.findFirst({ where: eq(users.email, email) });
	}

	static async createUser(values: {
		name: string;
		email: string;
		role: "user";
		passwordHash: string;
	}) {
		const [row] = await db
			.insert(users)
			.values(values)
			.onConflictDoNothing({ target: users.email })
			.returning();
		return row ?? null;
	}

	static async hitRateLimit(key: string, windowMs: number) {
		const nowMs = Date.now();
		const resetAt = new Date(nowMs + windowMs);
		const now = new Date(nowMs).toISOString();
		const [row] = await db
			.insert(rateLimits)
			.values({ key, count: 1, resetAt })
			.onConflictDoUpdate({
				target: rateLimits.key,
				set: {
					count: sql`case when ${rateLimits.resetAt} <= ${now}::timestamptz then 1 else ${rateLimits.count} + 1 end`,
					resetAt: sql`case when ${rateLimits.resetAt} <= ${now}::timestamptz then ${resetAt.toISOString()}::timestamptz else ${rateLimits.resetAt} end`,
				},
			})
			.returning({ count: rateLimits.count });
		return row.count;
	}

	static async recordFailure(
		userId: string,
		failedAttempts: number,
		lockedUntil: Date | null,
	) {
		await db
			.update(users)
			.set({ failedAttempts, lockedUntil })
			.where(eq(users.id, userId));
	}

	static async clearFailures(userId: string) {
		await db
			.update(users)
			.set({ failedAttempts: 0, lockedUntil: null })
			.where(eq(users.id, userId));
	}

	static async createSession(values: {
		userId: string;
		app: SessionApp;
		tokenHash: string;
		remember: boolean;
		expiresAt: Date;
	}) {
		await db.insert(sessions).values(values);
	}

	static async findSession(tokenHash: string) {
		const [row] = await db
			.select({ session: sessions, user: users })
			.from(sessions)
			.innerJoin(users, eq(users.id, sessions.userId))
			.where(eq(sessions.tokenHash, tokenHash))
			.limit(1);
		return row ?? null;
	}

	static async extendSession(id: string, expiresAt: Date) {
		await db.update(sessions).set({ expiresAt }).where(eq(sessions.id, id));
	}

	static async deleteSession(id: string) {
		await db.delete(sessions).where(eq(sessions.id, id));
	}

	static async deleteSessionByHash(tokenHash: string) {
		await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
	}

	static async deleteExpired() {
		const now = new Date();
		await db.delete(sessions).where(lt(sessions.expiresAt, now));
		await db.delete(rateLimits).where(lt(rateLimits.resetAt, now));
	}
}
