import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import * as s3 from "../../infra/storage/s3";
import { AdminAspirationRepository } from "./repository";
import { AdminAspirationService } from "./service";

afterEach(() => {
	mock.restore();
});

const ACTOR_ID = "admin-1";
const ASPIRATION_ID = "11111111-1111-4111-8111-111111111111";

const listRow = (overrides: Record<string, unknown> = {}) => ({
	aspiration: {
		id: "a-1",
		title: "Wi-Fi lambat",
		description: "Sinyal lemah",
		isAnonymous: false,
		handlingStatus: "under_review" as const,
		rejectionReason: null,
		createdAt: new Date("2026-01-01T00:00:00.000Z"),
	},
	category: { id: "cat-1", name: "Fasilitas", slug: "fasilitas" },
	authorName: "Budi Santoso",
	...overrides,
});

const detailRow = (overrides: Record<string, unknown> = {}) => ({
	aspiration: {
		id: "a-1",
		title: "Wi-Fi lambat",
		description: "Sinyal lemah",
		categoryId: "cat-1",
		isAnonymous: false,
		handlingStatus: "under_review" as const,
		rejectionReason: null,
		officialResponse: null,
		officialResponseAt: null,
		createdAt: new Date("2026-01-01T00:00:00.000Z"),
	},
	category: { id: "cat-1", name: "Fasilitas", slug: "fasilitas" },
	authorName: "Budi Santoso",
	attachments: [],
	...overrides,
});

describe("AdminAspirationService.list", () => {
	test("masks the author name, keeps anonymous authors hidden, and returns counts and categories", async () => {
		spyOn(AdminAspirationRepository, "list").mockResolvedValue({
			rows: [
				listRow(),
				listRow({
					aspiration: { ...listRow().aspiration, id: "a-2", isAnonymous: true },
					authorName: "Siti Aminah",
				}),
			],
			total: 2,
			counts: { all: 5, rejected: 1 },
		});
		spyOn(AdminAspirationRepository, "findCategoryOptions").mockResolvedValue([
			{ id: "cat-1", name: "Fasilitas" },
		]);

		const result = await AdminAspirationService.list({ page: 1, pageSize: 10 });

		expect(result.items[0]).toEqual({
			id: "a-1",
			title: "Wi-Fi lambat",
			description: "Sinyal lemah",
			category: { id: "cat-1", name: "Fasilitas", slug: "fasilitas" },
			authorName: "B**i S*****o",
			isAnonymous: false,
			handlingStatus: "under_review",
			rejectionReason: null,
			createdAt: "2026-01-01T00:00:00.000Z",
		});
		expect(result.items[1].authorName).toBeNull();
		expect(result.categories).toEqual([{ id: "cat-1", name: "Fasilitas" }]);
		expect(result.counts).toEqual({ all: 5, rejected: 1 });
		expect(result.total).toBe(2);
	});

	test("defaults to page 1 and pageSize 10 when the query has none", async () => {
		spyOn(AdminAspirationRepository, "list").mockResolvedValue({
			rows: [],
			total: 0,
			counts: { all: 0, rejected: 0 },
		});
		spyOn(AdminAspirationRepository, "findCategoryOptions").mockResolvedValue([]);

		const result = await AdminAspirationService.list({});

		expect(result.page).toBe(1);
		expect(result.pageSize).toBe(10);
	});

	test("passes the query to the repository unchanged", async () => {
		const list = spyOn(AdminAspirationRepository, "list").mockResolvedValue({
			rows: [],
			total: 0,
			counts: { all: 0, rejected: 0 },
		});
		spyOn(AdminAspirationRepository, "findCategoryOptions").mockResolvedValue([]);
		const query = { q: "wifi", handling: "rejected" as const, sort: "oldest" as const };

		await AdminAspirationService.list(query);

		expect(list).toHaveBeenCalledWith(query);
	});
});

describe("AdminAspirationService.detail", () => {
	test("returns the detail with masked author and signed attachment URLs", async () => {
		spyOn(AdminAspirationRepository, "findDetail").mockResolvedValue(
			detailRow({
				attachments: [
					{
						id: "att-1",
						originalName: "foto.jpg",
						mimeType: "image/jpeg",
						sizeBytes: 2048,
						storageKey: "aspirations/a-1/foto.jpg",
					},
				],
			}) as never,
		);
		const sign = spyOn(s3, "createDownloadUrl").mockResolvedValue("https://signed.example/foto");

		const result = await AdminAspirationService.detail(ASPIRATION_ID);

		expect(sign).toHaveBeenCalledWith({
			key: "aspirations/a-1/foto.jpg",
			fileName: "foto.jpg",
		});
		expect(result.authorName).toBe("B**i S*****o");
		expect(result.attachments).toEqual([
			{
				id: "att-1",
				name: "foto.jpg",
				type: "image/jpeg",
				size: 2048,
				url: "https://signed.example/foto",
			},
		]);
		expect(result.createdAt).toBe("2026-01-01T00:00:00.000Z");
		expect(result.officialResponseAt).toBeNull();
	});

	test("returns a null author name for anonymous aspirations", async () => {
		spyOn(AdminAspirationRepository, "findDetail").mockResolvedValue(
			detailRow({
				aspiration: { ...detailRow().aspiration, isAnonymous: true },
			}) as never,
		);

		const result = await AdminAspirationService.detail(ASPIRATION_ID);

		expect(result.authorName).toBeNull();
		expect(result.isAnonymous).toBe(true);
	});

	test("converts the official response timestamp to ISO", async () => {
		spyOn(AdminAspirationRepository, "findDetail").mockResolvedValue(
			detailRow({
				aspiration: {
					...detailRow().aspiration,
					officialResponse: "Sudah diperbaiki",
					officialResponseAt: new Date("2026-01-05T08:00:00.000Z"),
				},
			}) as never,
		);

		const result = await AdminAspirationService.detail(ASPIRATION_ID);

		expect(result.officialResponse).toBe("Sudah diperbaiki");
		expect(result.officialResponseAt).toBe("2026-01-05T08:00:00.000Z");
	});

	test("throws 404 when the aspiration does not exist", async () => {
		spyOn(AdminAspirationRepository, "findDetail").mockResolvedValue(null);

		await expect(AdminAspirationService.detail(ASPIRATION_ID)).rejects.toMatchObject({
			code: 404,
			response: { message: "Aspirasi tidak ditemukan." },
		});
	});
});

describe("AdminAspirationService.reject", () => {
	test("trims the reason and records the rejection", async () => {
		const update = spyOn(AdminAspirationRepository, "updateHandling").mockResolvedValue(true);

		await AdminAspirationService.reject(ASPIRATION_ID, "  Tidak sesuai  ", ACTOR_ID);

		expect(update).toHaveBeenCalledWith(ASPIRATION_ID, "rejected", "Tidak sesuai", ACTOR_ID);
	});

	test("throws 404 when no aspiration was updated", async () => {
		spyOn(AdminAspirationRepository, "updateHandling").mockResolvedValue(false);

		await expect(
			AdminAspirationService.reject(ASPIRATION_ID, "Tidak sesuai", ACTOR_ID),
		).rejects.toMatchObject({ code: 404 });
	});
});

describe("AdminAspirationService.updateHandling", () => {
	test("sets the status with no rejection reason", async () => {
		const update = spyOn(AdminAspirationRepository, "updateHandling").mockResolvedValue(true);

		await AdminAspirationService.updateHandling(ASPIRATION_ID, "in_progress", ACTOR_ID);

		expect(update).toHaveBeenCalledWith(ASPIRATION_ID, "in_progress", null, ACTOR_ID);
	});

	test("throws 404 when no aspiration was updated", async () => {
		spyOn(AdminAspirationRepository, "updateHandling").mockResolvedValue(false);

		await expect(
			AdminAspirationService.updateHandling(ASPIRATION_ID, "completed", ACTOR_ID),
		).rejects.toMatchObject({ code: 404 });
	});
});

describe("AdminAspirationService.saveOfficialResponse", () => {
	test("trims the text before saving", async () => {
		const update = spyOn(
			AdminAspirationRepository,
			"updateOfficialResponse",
		).mockResolvedValue(true);

		await AdminAspirationService.saveOfficialResponse(
			ASPIRATION_ID,
			"  Sudah kami perbaiki.  ",
			ACTOR_ID,
		);

		expect(update).toHaveBeenCalledWith(ASPIRATION_ID, "Sudah kami perbaiki.", ACTOR_ID);
	});

	test("throws 404 when the aspiration does not exist", async () => {
		spyOn(AdminAspirationRepository, "updateOfficialResponse").mockResolvedValue(false);

		await expect(
			AdminAspirationService.saveOfficialResponse(ASPIRATION_ID, "Teks", ACTOR_ID),
		).rejects.toMatchObject({ code: 404 });
	});
});
