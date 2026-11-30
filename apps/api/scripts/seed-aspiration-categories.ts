import { sql } from "drizzle-orm";
import { aspirationCategories } from "../src/infra/database/schema";
import { db } from "../src/infra/database/database";

const categories = [
	{
		name: "Akademik",
		slug: "akademik",
		sortOrder: 1,
		description: "Perkuliahan, jadwal kuliah, nilai, dan bimbingan akademik.",
	},
	{
		name: "Fasilitas Kampus",
		slug: "fasilitas-kampus",
		sortOrder: 2,
		description: "Gedung, ruang kelas, laboratorium, perpustakaan, dan sarana umum.",
	},
	{
		name: "Layanan Administrasi",
		slug: "layanan-administrasi",
		sortOrder: 3,
		description: "Prosedur BAAK, legalisir, surat menyurat, dan layanan akademik.",
	},
	{
		name: "Teknologi & SI",
		slug: "teknologi-dan-si",
		sortOrder: 4,
		description: "SIAKAD, jaringan internet, aplikasi kampus, dan layanan digital.",
	},
	{
		name: "Kegiatan Mahasiswa",
		slug: "kegiatan-mahasiswa",
		sortOrder: 5,
		description: "Organisasi, UKM, seminar, dan kegiatan kemahasiswaan.",
	},
	{
		name: "Lingkungan Kampus",
		slug: "lingkungan-kampus",
		sortOrder: 6,
		description: "Kebersihan, keamanan, penghijauan, dan kenyamanan area kampus.",
	},
	{
		name: "Lainnya",
		slug: "lainnya",
		sortOrder: 7,
		description: "Masukan yang tidak termasuk kategori lain.",
	},
];

const rows = await db
	.insert(aspirationCategories)
	.values(categories.map((category) => ({ ...category, active: true })))
	.onConflictDoUpdate({
		target: aspirationCategories.slug,
		set: {
			name: sql`excluded.name`,
			description: sql`excluded.description`,
			sortOrder: sql`excluded.sort_order`,
			active: true,
		},
	})
	.returning();

console.log(`Seeded ${rows.length} aspiration categories.`);
process.exit(0);
