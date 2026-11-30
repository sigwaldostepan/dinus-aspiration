import { expect, test } from "@playwright/test";
import {
	cleanupFixtures,
	createRunId,
	loginAsAdmin,
	requireAdminEnv,
	seedFixtures,
} from "./fixtures";

const RUN_ID = createRunId();
const titleOf = (suffix: string) => `E2E ${RUN_ID} ${suffix}`;
const rowOf = (page: import("@playwright/test").Page, suffix: string) =>
	page.locator("tr", { hasText: titleOf(suffix) });

test.beforeAll(() => {
	requireAdminEnv();
	seedFixtures(RUN_ID);
});

test.afterAll(() => {
	cleanupFixtures(RUN_ID);
});

test.beforeEach(async ({ page }) => {
	await loginAsAdmin(page);
	await page.goto("/categories");
	await expect(page.getByRole("heading", { name: "Manajemen Kategori" })).toBeVisible();
});

test("adds a new category with a description", async ({ page }) => {
	const name = titleOf("baru");
	await page.getByRole("button", { name: "Tambah Kategori" }).click();

	const dialog = page.getByRole("dialog", { name: "Tambah Kategori" });
	await dialog.getByLabel("Nama Kategori *").fill(name);
	await dialog.getByLabel("Deskripsi Singkat").fill("Deskripsi uji.");
	await dialog.getByRole("button", { name: "Simpan Kategori" }).click();

	await expect(dialog).toBeHidden();
	await expect(rowOf(page, "baru")).toBeVisible();
});

test("edits a category's name", async ({ page }) => {
	await page.getByRole("button", { name: "Tambah Kategori" }).click();
	const add = page.getByRole("dialog", { name: "Tambah Kategori" });
	await add.getByLabel("Nama Kategori *").fill(titleOf("edit"));
	await add.getByRole("button", { name: "Simpan Kategori" }).click();
	await expect(add).toBeHidden();

	await rowOf(page, "edit")
		.getByRole("button", { name: `Edit ${titleOf("edit")}` })
		.click();

	const dialog = page.getByRole("dialog", { name: "Edit Kategori" });
	await dialog.getByLabel("Nama Kategori *").fill(titleOf("diubah"));
	await dialog.getByRole("button", { name: "Simpan Kategori" }).click();

	await expect(dialog).toBeHidden();
	await expect(rowOf(page, "diubah")).toBeVisible();
});

test("toggles a category between active and inactive", async ({ page }) => {
	const toggle = rowOf(page, "tujuan").getByRole("switch");
	await expect(toggle).toHaveAttribute("aria-checked", "true");

	await toggle.click();
	await expect(toggle).toHaveAttribute("aria-checked", "false");

	await toggle.click();
	await expect(toggle).toHaveAttribute("aria-checked", "true");
});

test("delete is blocked for a category that still has aspirations", async ({
	page,
}) => {
	await expect(
		rowOf(page, "tujuan").getByRole("button", {
			name: `Hapus ${titleOf("tujuan")}`,
		}),
	).toBeDisabled();
});

test("deletes an unused category after confirmation", async ({ page }) => {
	const name = titleOf("kosong");
	await page.getByRole("button", { name: "Tambah Kategori" }).click();
	const dialog = page.getByRole("dialog", { name: "Tambah Kategori" });
	await dialog.getByLabel("Nama Kategori *").fill(name);
	await dialog.getByRole("button", { name: "Simpan Kategori" }).click();
	await expect(dialog).toBeHidden();

	page.once("dialog", (confirm) => confirm.accept());
	await rowOf(page, "kosong")
		.getByRole("button", { name: `Hapus ${name}` })
		.click();

	await expect(rowOf(page, "kosong")).toHaveCount(0);
});

test("merge moves aspirations to the target and removes the source", async ({
	page,
}) => {
	await page.getByRole("button", { name: "Gabungkan Kategori" }).click();

	const dialog = page.getByRole("dialog", { name: "Gabungkan Kategori" });
	const source = dialog.getByLabel("Kategori Sumber");
	const sourceValue = await source
		.locator("option", { hasText: titleOf("sumber") })
		.getAttribute("value");
	await source.selectOption(sourceValue ?? "");
	await dialog
		.getByLabel("Kategori Tujuan")
		.selectOption({ label: titleOf("tujuan") });
	await dialog.getByRole("button", { name: "Gabungkan", exact: true }).click();

	await expect(dialog).toBeHidden();
	await expect(rowOf(page, "sumber")).toHaveCount(0);
	await expect(page.getByText(/aspirasi berhasil dipindahkan/)).toBeVisible();
});
