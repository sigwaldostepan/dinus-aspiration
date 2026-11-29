import { createHash, randomBytes } from "node:crypto";

export type SessionApp = "web" | "admin";

const HOUR = 60 * 60 * 1000;

const TTL: Record<SessionApp, number> = {
	web: 7 * 24 * HOUR,
	admin: 12 * HOUR,
};

export function createToken(): string {
	return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
	return createHash("sha256").update(token).digest("hex");
}

export function ttlFor(app: SessionApp): number {
	return TTL[app];
}

// Web slides, admin never does. Extend only once the session is in its last half.
export function shouldSlide(
	app: SessionApp,
	expiresAt: Date,
	now: Date,
): boolean {
	if (app === "admin") return false;
	return expiresAt.getTime() - now.getTime() < TTL.web / 2;
}
