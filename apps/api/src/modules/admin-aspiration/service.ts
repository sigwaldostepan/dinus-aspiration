import { status } from "elysia";
import { createDownloadUrl } from "../../infra/storage/s3";
import type {
	ActiveHandlingStatus,
	AdminAspirationListQuery,
} from "./model";
import { AdminAspirationRepository } from "./repository";

const NOT_FOUND = { message: "Aspirasi tidak ditemukan." } as const;

function maskName(name: string) {
	return name
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.map((part) =>
			part.length === 1
				? `${part}*`
				: part[0] + "*".repeat(part.length - 2) + part.slice(-1),
		)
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

	static async detail(id: string) {
		const row = await AdminAspirationRepository.findDetail(id);
		if (!row) throw status(404, NOT_FOUND);

		const attachments = await Promise.all(
			row.attachments.map(async (item) => ({
				id: item.id,
				name: item.originalName,
				type: item.mimeType,
				size: item.sizeBytes,
				url: await createDownloadUrl({
					key: item.storageKey,
					fileName: item.originalName,
				}),
			})),
		);

		return {
			officialResponse: row.aspiration.officialResponse,
			officialResponseAt:
				row.aspiration.officialResponseAt?.toISOString() ?? null,
			id: row.aspiration.id,
			title: row.aspiration.title,
			description: row.aspiration.description,
			category: row.category,
			authorName: row.aspiration.isAnonymous ? null : maskName(row.authorName),
			isAnonymous: row.aspiration.isAnonymous,
			handlingStatus: row.aspiration.handlingStatus,
			rejectionReason: row.aspiration.rejectionReason,
			attachments,
			createdAt: row.aspiration.createdAt.toISOString(),
		};
	}

	static async reject(id: string, reason: string, actorId: string) {
		if (
			!(await AdminAspirationRepository.updateHandling(
				id,
				"rejected",
				reason.trim(),
				actorId,
			))
		)
			throw status(404, NOT_FOUND);
	}

	static async updateHandling(
		id: string,
		handlingStatus: ActiveHandlingStatus,
		actorId: string,
	) {
		if (
			!(await AdminAspirationRepository.updateHandling(
				id,
				handlingStatus,
				null,
				actorId,
			))
		)
			throw status(404, NOT_FOUND);
	}

	static async saveOfficialResponse(id: string, text: string, actorId: string) {
		const trimmed = text.trim();
		if (
			!(await AdminAspirationRepository.updateOfficialResponse(
				id,
				trimmed,
				actorId,
			))
		)
			throw status(404, NOT_FOUND);
	}
}
