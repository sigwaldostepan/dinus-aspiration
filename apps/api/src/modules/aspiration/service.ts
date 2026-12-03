import { status } from "elysia";
import { createUploadUrl, findObject } from "../../infra/storage/s3";
import type { AspirationCreateInput } from "./model";
import { AspirationRepository } from "./repository";

const CATEGORY_NOT_FOUND = { message: "Kategori tidak ditemukan." } as const;
const NOT_FOUND = { message: "Lampiran tidak ditemukan." } as const;
const NOT_UPLOADED = { message: "Berkas belum terunggah." } as const;

function extensionFor(mimeType: string) {
	return { "image/jpeg": "jpg", "image/png": "png", "application/pdf": "pdf" }[
		mimeType
	];
}

export abstract class AspirationService {
	static listCategories() {
		return AspirationRepository.findActiveCategories();
	}

	static async create(userId: string, input: AspirationCreateInput) {
		const category = await AspirationRepository.findActiveCategory(
			input.categoryId,
		);
		if (!category) throw status(422, CATEGORY_NOT_FOUND);

		const aspirationId = crypto.randomUUID();
		const staged = input.attachments.map((file) => {
			const id = crypto.randomUUID();
			return {
				id,
				storageKey: `aspirations/${aspirationId}/${id}.${extensionFor(file.type)}`,
				originalName: file.name,
				mimeType: file.type,
				sizeBytes: file.size,
			};
		});

		const { aspiration } = await AspirationRepository.createWithAttachments({
			id: aspirationId,
			userId,
			categoryId: category.id,
			title: input.title.trim(),
			description: input.description.trim(),
			isAnonymous: input.isAnonymous ?? false,
			attachments: staged,
		});

		const uploads = await Promise.all(
			staged.map(async (file) => ({
				attachmentId: file.id,
				url: await createUploadUrl({
					key: file.storageKey,
					contentType: file.mimeType,
					contentLength: file.sizeBytes,
				}),
			})),
		);

		return {
			aspiration: {
				id: aspiration.id,
				title: aspiration.title,
				description: aspiration.description,
				isAnonymous: aspiration.isAnonymous,
				category,
				handlingStatus: aspiration.handlingStatus,
				rejectionReason: aspiration.rejectionReason,
				publishedAt: aspiration.publishedAt?.toISOString() ?? null,
				attachments: [],
				createdAt: aspiration.createdAt.toISOString(),
			},
			uploads,
		};
	}

	static async confirmUpload(userId: string, attachmentId: string) {
		const attachment = await AspirationRepository.findOwnedAttachment(
			attachmentId,
			userId,
		);
		if (!attachment) throw status(404, NOT_FOUND);

		const object = await findObject(attachment.storageKey);
		if (!object || object.contentLength !== attachment.sizeBytes)
			throw status(409, NOT_UPLOADED);

		await AspirationRepository.markAttachmentUploaded(attachment.id);
	}

	static async listMine(userId: string) {
		const rows = await AspirationRepository.findMine(userId);
		return rows.map((row) => ({
			id: row.aspiration.id,
			title: row.aspiration.title,
			description: row.aspiration.description,
			isAnonymous: row.aspiration.isAnonymous,
			category: row.category,
			handlingStatus: row.aspiration.handlingStatus,
			rejectionReason: row.aspiration.rejectionReason,
			publishedAt: row.aspiration.publishedAt?.toISOString() ?? null,
			attachments: row.attachments.map((item) => ({
				id: item.id,
				name: item.originalName,
				type: item.mimeType,
				size: item.sizeBytes,
			})),
			createdAt: row.aspiration.createdAt.toISOString(),
			voteCount: row.voteCount,
			commentCount: row.commentCount,
		}));
	}
}
