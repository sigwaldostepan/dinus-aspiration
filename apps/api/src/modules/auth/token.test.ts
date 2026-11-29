import { describe, expect, test } from "bun:test";
import { createToken, hashToken, shouldSlide, ttlFor } from "./token";

const HOUR = 60 * 60 * 1000;

describe("createToken", () => {
	test("returns 32 random bytes as base64url", () => {
		const token = createToken();
		expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
		expect(createToken()).not.toBe(token);
	});
});

describe("hashToken", () => {
	test("is deterministic sha256 hex", () => {
		expect(hashToken("abc")).toBe(hashToken("abc"));
		expect(hashToken("abc")).toHaveLength(64);
		expect(hashToken("abc")).not.toBe("abc");
	});
});

describe("ttlFor", () => {
	test("web is 7 days, admin is 12 hours", () => {
		expect(ttlFor("web")).toBe(7 * 24 * HOUR);
		expect(ttlFor("admin")).toBe(12 * HOUR);
	});
});

describe("shouldSlide", () => {
	const now = new Date("2026-01-01T00:00:00Z");

	test("does not slide a fresh web session", () => {
		expect(shouldSlide("web", new Date(now.getTime() + ttlFor("web")), now)).toBe(
			false,
		);
	});

	test("slides a web session in its last half", () => {
		const expiresAt = new Date(now.getTime() + ttlFor("web") / 2 - 1);
		expect(shouldSlide("web", expiresAt, now)).toBe(true);
	});

	test("never slides admin", () => {
		expect(shouldSlide("admin", new Date(now.getTime() + 1000), now)).toBe(false);
	});
});
