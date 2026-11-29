export type Tone = "brand" | "success" | "warning" | "info" | "neutral";

export type HomeUser = { name: string } | null;

export type Category = { name: string; count: number };

export type Aspiration = {
	id: string;
	title: string;
	description: string;
	votes: number;
	comments: number;
	date: string;
	author: { name: string; nim: string };
	tags: { label: string; tone: Tone }[];
};

export type PopularTopic = { name: string; count: number };

export type HandlingStep = { title: string; description: string };
