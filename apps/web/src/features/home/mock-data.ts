import {
	Building2,
	Ellipsis,
	FileText,
	Flag,
	GraduationCap,
	Laptop,
	Leaf,
	type LucideIcon,
	Megaphone,
	MessageSquare,
	Users,
} from "lucide-react";
import type { Aspiration, Category, HandlingStep, PopularTopic } from "./types";

export const keywords = ["Beasiswa", "Wi-Fi", "Kantin"];

export const weeklyStats = [
	{ label: "Aspirasi masuk", value: 148, icon: MessageSquare },
	{ label: "Dipublikasikan", value: 92, icon: Megaphone },
	{ label: "Selesai ditangani", value: 41, icon: Flag },
];

export const followUpProgress = 87;

export const categories: (Category & { icon: LucideIcon })[] = [
	{ name: "Akademik", count: 312, icon: GraduationCap },
	{ name: "Fasilitas Kampus", count: 268, icon: Building2 },
	{ name: "Layanan Administrasi", count: 164, icon: FileText },
	{ name: "Teknologi & SI", count: 143, icon: Laptop },
	{ name: "Kegiatan Mahasiswa", count: 121, icon: Users },
	{ name: "Lingkungan Kampus", count: 86, icon: Leaf },
	{ name: "Lainnya", count: 58, icon: Ellipsis },
];

export const aspirations: Aspiration[] = [
	{
		id: "1",
		title: "Jam operasional perpustakaan perlu diperpanjang hingga 22.00",
		description:
			"Perpustakaan pusat tutup pukul 16.00 padahal banyak mahasiswa yang baru selesai kelas sore.",
		votes: 126,
		comments: 18,
		date: "12 Feb 2025",
		author: { name: "Rizky Ananda", nim: "11224102" },
		tags: [
			{ label: "Fasilitas Kampus", tone: "brand" },
			{ label: "Dipublikasikan", tone: "success" },
		],
	},
	{
		id: "2",
		title: "Wi-Fi di Gedung H sering terputus saat jam perkuliahan",
		description:
			"Koneksi internet di lantai 2 dan 3 Gedung H tidak stabil sejak awal semester genap.",
		votes: 98,
		comments: 24,
		date: "11 Feb 2025",
		author: { name: "Nadia Kusuma", nim: "11223877" },
		tags: [
			{ label: "Teknologi & SI", tone: "brand" },
			{ label: "Dipublikasikan", tone: "success" },
			{ label: "Sedang Diproses", tone: "warning" },
		],
	},
	{
		id: "3",
		title: "Usulan penambahan tempat sampah terpisah di area kantin",
		description:
			"Sampah organik dan anorganik masih tercampur di kantin pusat sehingga sulit didaur ulang.",
		votes: 64,
		comments: 9,
		date: "10 Feb 2025",
		author: { name: "Aulia Pramesti", nim: "11223344" },
		tags: [
			{ label: "Lingkungan Kampus", tone: "brand" },
			{ label: "Menunggu Moderasi", tone: "warning" },
		],
	},
];

export const popularTopics: PopularTopic[] = [
	{ name: "Peminjaman ruang kelas", count: 34 },
	{ name: "Kualitas Wi-Fi kampus", count: 28 },
	{ name: "Biaya cetak dokumen", count: 21 },
	{ name: "Jam layanan BAAK", count: 17 },
	{ name: "Kebersihan toilet gedung", count: 12 },
];

export const handlingSteps: HandlingStep[] = [
	{
		title: "Sampaikan",
		description:
			"Mahasiswa mengirim aspirasi lengkap dengan kategori dan lampiran.",
	},
	{
		title: "Moderasi",
		description:
			"Pihak kampus meninjau kelayakan sebelum aspirasi dipublikasikan.",
	},
	{
		title: "Ditanggapi",
		description: "Pihak kampus memberi tanggapan resmi dan memperbarui status.",
	},
	{
		title: "Dipantau",
		description:
			"Mahasiswa memantau progres hingga aspirasi dinyatakan selesai.",
	},
];
