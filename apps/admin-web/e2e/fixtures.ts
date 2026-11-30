import { execFileSync } from "node:child_process";
import { expect, type Page } from "@playwright/test";

export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? "";
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? "";
export const USER_PASSWORD = process.env.E2E_USER_PASSWORD ?? "";

const API_DIR = "../api";

export function createRunId() {
	return crypto.randomUUID().slice(0, 8);
}

export function requireAdminEnv() {
	if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !USER_PASSWORD)
		throw new Error(
			"Set E2E_ADMIN_EMAIL, E2E_ADMIN_PASSWORD and E2E_USER_PASSWORD (apps/admin-web/.env) to run the e2e tests.",
		);
}

export function seedFixtures(runId: string) {
	execFileSync(
		"bun",
		["run", "scripts/seed-e2e.ts", "seed", runId, USER_PASSWORD],
		{ cwd: API_DIR, stdio: "inherit" },
	);
}

export function cleanupFixtures(runId: string) {
	execFileSync("bun", ["run", "scripts/seed-e2e.ts", "cleanup", runId], {
		cwd: API_DIR,
		stdio: "inherit",
	});
}

// The TanStack Devtools trigger is fixed bottom-right in dev builds and covers the
// pagination controls, so hide it for e2e runs.
export async function hideDevtools(page: Page) {
	await page.addInitScript(() => {
		const style = document.createElement("style");
		style.textContent = '[data-testid="tanstack_devtools"] { display: none !important; }';
		document.addEventListener("DOMContentLoaded", () => document.head.appendChild(style));
	});
}

export async function loginAsAdmin(page: Page) {
	await hideDevtools(page);
	await page.goto("/login");
	await page.getByLabel("Email").fill(ADMIN_EMAIL);
	await page.getByLabel("Kata sandi").fill(ADMIN_PASSWORD);
	await page.getByRole("button", { name: "Masuk" }).click();
	await expect(page).not.toHaveURL(/\/login$/);
}
