import { status } from "elysia";
import type { AdminAspirationListQuery } from "./model";
import { AdminAspirationRepository } from "./repository";

const NOT_FOUND = { message: "Aspirasi tidak ditemukan." } as const;

function maskName(name: string) {
	return name
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.map((part) => part[0] + "*".repeat(Math.max(1, part.length - 1)))
		.join(" ");
}

export abstract class AdminAspirationService {
	static async list(query: AdminAspirationListQuery) {
		const [{ rows, total, counts }, categories] = await Promise.all([
			AdminAspirationRepository.list(query),
			AdminAspirationRepository.findCategoryOptions(),
		]);

		return {
			items: rows.map((row) => ({
				id: row.aspiration.id,
				title: row.aspiration.title,
				description: row.aspiration.description,
				category: row.category,
				authorName: row.aspiration.isAnonymous
					? null
					: maskName(row.authorName),
				isAnonymous: row.aspiration.isAnonymous,
				moderationStatus: row.aspiration.moderationStatus,
				handlingStatus: row.aspiration.handlingStatus,
				rejectionReason: row.aspiration.rejectionReason,
				createdAt: row.aspiration.createdAt.toISOString(),
			})),
			categories,
			total,
			page: query.page ?? 1,
			pageSize: query.pageSize ?? 10,
			counts,
		};
	}

	static async approve(id: string) {
		if (!(await AdminAspirationRepository.approve(id)))
			throw status(404, NOT_FOUND);
	}

	static async reject(id: string, reason: string) {
		const trimmed = reason.trim();
		if (!(await AdminAspirationRepository.reject(id, trimmed)))
			throw status(404, NOT_FOUND);
	}
}
