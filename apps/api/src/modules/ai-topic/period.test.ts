import { describe, expect, test } from "bun:test";
import { resolvePeriod } from "./period";

describe("resolvePeriod", () => {
	test("minggu dimulai Senin dan berakhir Minggu dalam WIB", () => {
		const { start, end } = resolvePeriod("week", "2026-12-02");
		expect(start.toISOString()).toBe("2026-11-29T17:00:00.000Z");
		expect(end.toISOString()).toBe("2026-12-06T17:00:00.000Z");
	});

	test("Minggu malam WIB masih masuk minggu sebelumnya", () => {
		const { start, end } = resolvePeriod("week", "2026-11-29");
		expect(start.toISOString()).toBe("2026-11-22T17:00:00.000Z");
		expect(end.toISOString()).toBe("2026-11-29T17:00:00.000Z");
	});

	test("Senin tanggal baru masuk minggu baru", () => {
		const { start } = resolvePeriod("week", "2026-11-30");
		expect(start.toISOString()).toBe("2026-11-29T17:00:00.000Z");
	});

	test("bulan dihitung dari tanggal 1 sampai awal bulan berikutnya dalam WIB", () => {
		const { start, end } = resolvePeriod("month", "2026-12-31");
		expect(start.toISOString()).toBe("2026-11-30T17:00:00.000Z");
		expect(end.toISOString()).toBe("2026-12-31T17:00:00.000Z");
	});
});
