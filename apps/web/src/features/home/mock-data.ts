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
import type { Category, FaqItem, HandlingStep } from "./types";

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

export const faqItems: FaqItem[] = [
	{
		question: "Bagaimana cara menyampaikan aspirasi di platform ini?",
		answer:
			"Buka menu Sampaikan Aspirasi, lalu isi judul, kategori, dan deskripsi. Aspirasi akan masuk tahap moderasi sebelum dipublikasikan.",
	},
	{
		question: "Apakah aspirasi saya bisa dilihat mahasiswa lain?",
		answer:
			"Placeholder: jelaskan apakah aspirasi dipublikasikan dan apakah identitas pengirim ditampilkan.",
	},
	{
		question: "Berapa lama proses moderasi aspirasi?",
		answer:
			"Placeholder: jelaskan estimasi waktu moderasi, misalnya rata-rata 2,4 hari kerja.",
	},
	{
		question: "Bagaimana aspirasi diteruskan ke pihak kampus?",
		answer:
			"Placeholder: jelaskan alur penerusan aspirasi ke unit terkait setelah moderasi.",
	},
	{
		question: "Bisakah saya mengubah aspirasi yang sudah dikirim?",
		answer:
			"Placeholder: jelaskan apakah pengguna dapat mengubah aspirasi setelah dikirim.",
	},
];
