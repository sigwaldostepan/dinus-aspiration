export const stats = [
	{
		label: "Total Aspirasi Masuk",
		value: 148,
		delta: "+12 minggu ini",
		tone: "info",
	},
	{
		label: "Menunggu Moderasi",
		value: 14,
		delta: "Perlu ditinjau hari ini",
		tone: "warning",
	},
	{
		label: "Dipublikasikan",
		value: 92,
		delta: "62% dari total aspirasi",
		tone: "success",
	},
	{
		label: "Sedang Diproses",
		value: 18,
		delta: "Dalam penanganan",
		tone: "warning",
	},
	{
		label: "Selesai",
		value: 41,
		delta: "Rata-rata 6 hari kerja",
		tone: "action",
	},
	{
		label: "Ditolak",
		value: 9,
		delta: "6% dari total aspirasi",
		tone: "danger",
	},
] as const;

export const incomingAspirations = [
	{
		id: "1",
		title: "Jam operasional perpustakaan perlu diperpanjang hingga 22.00",
		category: "Fasilitas Kampus",
		date: "12 Feb 2025 · 08.14",
		author: "Rizky Ananda",
		status: "menunggu",
	},
	{
		id: "2",
		title: "Usulan penambahan tempat sampah terpisah di area kantin",
		category: "Lingkungan Kampus",
		date: "11 Feb 2025 · 16.40",
		author: "Bagas Wirawan",
		status: "pemeriksaan",
	},
	{
		id: "3",
		title: "Formulir peminjaman ruang kelas masih manual",
		category: "Teknologi & SI",
		date: "11 Feb 2025 · 14.02",
		author: "Nadia Kusuma",
		status: "menunggu",
	},
	{
		id: "4",
		title: "Biaya cetak dokumen legalisir di BAAK terlalu tinggi",
		category: "Layanan Administrasi",
		date: "10 Feb 2025 · 11.25",
		author: "Sinta Maharani",
		status: "pemeriksaan",
	},
	{
		id: "5",
		title: "Kebersihan toilet Gedung B perlu ditingkatkan",
		category: "Lingkungan Kampus",
		date: "10 Feb 2025 · 09.10",
		author: "Aulia Pramesti",
		status: "menunggu",
	},
] as const;

export const topTopics = [
	{ name: "Peminjaman ruang kelas", count: 34 },
	{ name: "Kualitas Wi-Fi kampus", count: 28 },
	{ name: "Biaya cetak dokumen", count: 21 },
] as const;

export const recentActivities = [
	{
		text: "Dimas Bagus menyetujui “Akses lift Gedung C…”",
		time: "8 menit lalu",
		kind: "approve",
	},
	{
		text: "Dimas Bagus menolak “Jadwal konsultasi dosen…”",
		time: "26 menit lalu",
		kind: "reject",
	},
	{
		text: "Tanggapan resmi dikirim untuk “Jam operasional…”",
		time: "1 jam lalu",
		kind: "respond",
	},
	{
		text: "Status diperbarui: Sedang Diproses → Selesai",
		time: "2 jam lalu",
		kind: "update",
	},
] as const;

export const handlingProgress = [
	{ label: "Sedang Diproses", value: 18, tone: "warning", width: 260 },
	{ label: "Selesai", value: 41, tone: "success", width: 180 },
	{ label: "Belum Ditanggapi", value: 23, tone: "muted", width: 100 },
	{ label: "Dalam Peninjauan", value: 10, tone: "info", width: 150 },
] as const;

export const moderationQueue = { count: 14, needsReview: 3 };
