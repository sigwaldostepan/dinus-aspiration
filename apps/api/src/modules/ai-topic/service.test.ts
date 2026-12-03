import { describe, expect, test } from "bun:test";
import { matchExistingLabel, parseAssignment } from "./service";

describe("parseAssignment", () => {
	test("mengambil topik, kata kunci, dan deskripsi serta merapikan spasi", () => {
		expect(
			parseAssignment(
				'{"topic": "  Kualitas   Jaringan Internet  ", "keywords": [" wifi ", "sinyal", "kampus"], "description": " Keluhan koneksi. "}',
			),
		).toEqual({
			topic: "Kualitas Jaringan Internet",
			keywords: ["wifi", "sinyal", "kampus"],
			description: "Keluhan koneksi.",
		});
	});

	test("menolak respons yang tidak memiliki topik string", () => {
		expect(parseAssignment('{"label": "Wi-Fi"}')).toBeNull();
		expect(parseAssignment('{"topic": 42}')).toBeNull();
		expect(parseAssignment('{"topic": "   "}')).toBeNull();
	});

	test("mengosongkan kata kunci yang kurang dari tiga dan deskripsi kosong", () => {
		expect(
			parseAssignment('{"topic": "Wi-Fi", "keywords": ["wifi"], "description": "  "}'),
		).toEqual({ topic: "Wi-Fi", keywords: null, description: null });
	});

	test("membatasi kata kunci maksimal lima", () => {
		const result = parseAssignment(
			'{"topic": "Wi-Fi", "keywords": ["a", "b", "c", "d", "e", "f"], "description": "x"}',
		);
		expect(result?.keywords).toHaveLength(5);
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
