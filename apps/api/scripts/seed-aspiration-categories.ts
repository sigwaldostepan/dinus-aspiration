import { sql } from "drizzle-orm";
import { aspirationCategories } from "../src/infra/database/schema";
import { db } from "../src/infra/database/database";

const categories = [
	{ name: "Akademik", slug: "akademik", sortOrder: 1 },
	{ name: "Fasilitas Kampus", slug: "fasilitas-kampus", sortOrder: 2 },
	{ name: "Layanan Administrasi", slug: "layanan-administrasi", sortOrder: 3 },
	{ name: "Teknologi & SI", slug: "teknologi-dan-si", sortOrder: 4 },
	{ name: "Kegiatan Mahasiswa", slug: "kegiatan-mahasiswa", sortOrder: 5 },
	{ name: "Lingkungan Kampus", slug: "lingkungan-kampus", sortOrder: 6 },
	{ name: "Lainnya", slug: "lainnya", sortOrder: 7 },
];

const rows = await db
	.insert(aspirationCategories)
	.values(categories.map((category) => ({ ...category, active: true })))
	.onConflictDoUpdate({
		target: aspirationCategories.slug,
		set: {
			name: sql`excluded.name`,
			sortOrder: sql`excluded.sort_order`,
			active: true,
		},
	})
	.returning();

console.log(`Seeded ${rows.length} aspiration categories.`);
process.exit(0);
