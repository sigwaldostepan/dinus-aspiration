import { expect, type Page, test } from "@playwright/test";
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
	await page.goto("/aspirations");
	await page.getByPlaceholder("Cari judul atau kata kunci...").fill(RUN_ID);
	await expect(page.locator("tbody tr").first()).toContainText(RUN_ID);
});

async function searchTitle(page: Page, suffix: string) {
	await page.getByPlaceholder("Cari judul atau kata kunci...").fill(titleOf(suffix));
	await expect(rowOf(page, suffix)).toBeVisible();
}

test("new aspirations show accepted handling and no approve control", async ({
	page,
}) => {
	await searchTitle(page, "approve");
	await expect(rowOf(page, "approve").getByText("Diterima")).toBeVisible();
	await expect(
		rowOf(page, "approve").getByRole("button", { name: /^Setujui / }),
	).toHaveCount(0);
});

test("summary cards show total and rejected counts", async ({ page }) => {
	const summary = page.getByRole("region", { name: "Ringkasan aspirasi" });
	await expect(summary).toBeVisible();
	await expect(summary.getByText("Total Aspirasi")).toBeVisible();
	await expect(summary.getByText("Ditolak")).toBeVisible();
});

test("search narrows the table to matching titles", async ({ page }) => {
	await page.getByPlaceholder("Cari judul atau kata kunci...").fill(
		titleOf("terlama"),
	);
	await expect(rowOf(page, "terlama")).toBeVisible();
	await expect(rowOf(page, "approve")).toHaveCount(0);
});

test("category filter narrows the table", async ({ page }) => {
	await page
		.getByLabel("Filter kategori")
		.selectOption({ label: titleOf("terpakai") });
	await expect(rowOf(page, "terpakai item")).toBeVisible();
	await expect(rowOf(page, "approve")).toHaveCount(0);
});

test("rejected tab shows only rejected rows", async ({ page }) => {
	await page.getByRole("button", { name: /^Ditolak\s*\d+/ }).click();
	await expect(page.getByLabel("Filter status penanganan")).toHaveValue(
		"rejected",
	);
	await expect(rowOf(page, "reject")).toBeVisible();
	await expect(rowOf(page, "approve")).toHaveCount(0);
});

test("handling filter narrows by handling status", async ({ page }) => {
	await page.getByLabel("Filter status penanganan").selectOption("in_progress");
	await expect(rowOf(page, "review")).toBeVisible();
	await expect(rowOf(page, "approve")).toHaveCount(0);
});

test("sort puts the oldest aspiration first", async ({ page }) => {
	await page.getByLabel("Urutkan").selectOption("oldest");
	await expect(page.locator("tbody tr").first()).toContainText(
		titleOf("terlama"),
	);
});

test("paging moves through the result set", async ({ page }) => {
	await expect(page.getByText(/Halaman 1 dari 2/)).toBeVisible();
	await page.getByRole("button", { name: "Halaman berikutnya" }).click();
	await expect(page.getByText(/Halaman 2 dari 2/)).toBeVisible();
	await page.getByRole("button", { name: "Halaman sebelumnya" }).click();
	await expect(page.getByText(/Halaman 1 dari 2/)).toBeVisible();
});

test("rejecting requires a reason and a note", async ({ page }) => {
	await rowOf(page, "reject")
		.getByRole("button", { name: /^Tolak / })
		.click();

	const dialog = page.getByRole("dialog", { name: "Tolak Aspirasi" });
	const submit = dialog.getByRole("button", { name: "Tolak Aspirasi" });
	await expect(submit).toBeDisabled();

	await dialog.getByLabel("Alasan Penolakan *").selectOption({
		label: "Duplikat dengan aspirasi lain",
	});
	await expect(submit).toBeDisabled();

	await dialog
		.getByLabel("Catatan untuk Mahasiswa *")
		.fill("Sudah ada aspirasi serupa.");
	await expect(submit).toBeEnabled();
});

test("title opens the aspiration detail page with handling controls", async ({
	page,
}) => {
	await searchTitle(page, "approve");
	await rowOf(page, "approve")
		.getByRole("link", { name: titleOf("approve") })
		.click();

	await expect(page).toHaveURL(/\/aspirations\/[0-9a-f-]{36}$/);
	await expect(page.getByRole("heading", { name: "Detail Aspirasi" })).toBeVisible();
	await expect(
		page.getByRole("heading", { name: titleOf("approve") }),
	).toBeVisible();
	await expect(page.getByRole("radio", { name: "Dalam Peninjauan" })).toBeEnabled();
	await expect(
		page.getByRole("button", { name: "Setujui dan Publikasikan" }),
	).toHaveCount(0);
});

test("rejecting an aspiration marks it rejected", async ({ page }) => {
	await rowOf(page, "reject")
		.getByRole("button", { name: /^Tolak / })
		.click();

	const dialog = page.getByRole("dialog", { name: "Tolak Aspirasi" });
	await dialog.getByLabel("Alasan Penolakan *").selectOption({
		label: "Tidak sesuai pedoman aspirasi",
	});
	await dialog
		.getByLabel("Catatan untuk Mahasiswa *")
		.fill("Tidak memenuhi pedoman.");
	await dialog.getByRole("button", { name: "Tolak Aspirasi" }).click();

	await expect(dialog).toBeHidden();
	await expect(rowOf(page, "reject").getByText("Ditolak")).toBeVisible();
});
