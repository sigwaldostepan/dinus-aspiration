import { expect, test } from "@playwright/test";
import {
	ADMIN_EMAIL,
	cleanupFixtures,
	USER_PASSWORD,
	createRunId,
	loginAsAdmin,
	requireAdminEnv,
	seedFixtures,
} from "./fixtures";

const RUN_ID = createRunId();
const userEmail = `e2e-user-${RUN_ID}@dinus.test`;

test.beforeAll(() => {
	requireAdminEnv();
	seedFixtures(RUN_ID);
});

test.afterAll(() => {
	cleanupFixtures(RUN_ID);
});

test("wrong password shows an error and stays on login", async ({ page }) => {
	await page.goto("/login");
	await page.getByLabel("Email").fill(ADMIN_EMAIL);
	await page.getByLabel("Kata sandi").fill("wrong-password-xyz");
	await page.getByRole("button", { name: "Masuk" }).click();

	await expect(page.getByRole("alert")).toBeVisible();
	await expect(page).toHaveURL(/\/login$/);
});

test("non-admin account cannot sign in to admin", async ({ page }) => {
	await page.goto("/login");
	await page.getByLabel("Email").fill(userEmail);
	await page.getByLabel("Kata sandi").fill(USER_PASSWORD);
	await page.getByRole("button", { name: "Masuk" }).click();

	await expect(page.getByRole("alert")).toBeVisible();
	await expect(page).toHaveURL(/\/login$/);
});

test("admin signs in, sees the dashboard, and signs out", async ({ page }) => {
	await loginAsAdmin(page);
	await expect(page).toHaveURL(/\/$/);

	await page.getByRole("button", { name: "Keluar" }).click();
	await expect(page).toHaveURL(/\/login$/);
});

test("sidebar links reach each admin page and mark it active", async ({
	page,
}) => {
	await loginAsAdmin(page);

	const aspirationsLink = page.getByRole("link", {
		name: "Manajemen Aspirasi",
	});
	await aspirationsLink.click();
	await expect(page).toHaveURL(/\/aspirations$/);
	await expect(aspirationsLink).toHaveAttribute("aria-current", "page");

	const categoriesLink = page.getByRole("link", { name: "Manajemen Kategori" });
	await categoriesLink.click();
	await expect(page).toHaveURL(/\/categories$/);
	await expect(categoriesLink).toHaveAttribute("aria-current", "page");

	await page.getByRole("link", { name: "Dashboard" }).click();
	await expect(page).toHaveURL(/\/$/);
});
