INSERT INTO "aspiration_categories" ("name", "slug", "sort_order") VALUES
	('Akademik', 'akademik', 1),
	('Fasilitas Kampus', 'fasilitas-kampus', 2),
	('Layanan Administrasi', 'layanan-administrasi', 3),
	('Teknologi & SI', 'teknologi-dan-si', 4),
	('Kegiatan Mahasiswa', 'kegiatan-mahasiswa', 5),
	('Lingkungan Kampus', 'lingkungan-kampus', 6),
	('Lainnya', 'lainnya', 7)
ON CONFLICT ("slug") DO NOTHING;
