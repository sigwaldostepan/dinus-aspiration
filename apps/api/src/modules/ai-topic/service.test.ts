import { describe, expect, test } from "bun:test";
import { matchExistingLabel, parseTopic } from "./service";

describe("parseTopic", () => {
	test("mengambil topik dan merapikan spasi", () => {
		expect(parseTopic('{"topic": "  Kualitas   Jaringan Internet  "}')).toBe(
			"Kualitas Jaringan Internet",
		);
	});

	test("menolak respons yang tidak memiliki topik string", () => {
		expect(parseTopic('{"label": "Wi-Fi"}')).toBeNull();
		expect(parseTopic('{"topic": 42}')).toBeNull();
		expect(parseTopic('{"topic": "   "}')).toBeNull();
	});
});

describe("matchExistingLabel", () => {
	test("memakai label yang sudah ada jika hanya berbeda huruf besar-kecil", () => {
		expect(matchExistingLabel("jaringan kampus", ["Jaringan Kampus"])).toBe(
			"Jaringan Kampus",
		);
	});

	test("memakai label baru jika tidak ada yang cocok", () => {
		expect(matchExistingLabel("Kenyamanan Kelas", ["Jaringan Kampus"])).toBe(
			"Kenyamanan Kelas",
		);
	});
});
