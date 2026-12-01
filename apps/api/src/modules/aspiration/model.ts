import { t, type UnwrapSchema } from "elysia";

export const ATTACHMENT_TYPES = ["image/jpeg", "image/png", "application/pdf"] as const;
export const MAX_ATTACHMENTS = 3;
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

const attachmentMeta = t.Object({
	name: t.String({ minLength: 1, maxLength: 255, pattern: "\\S" }),
	type: t.Union(ATTACHMENT_TYPES.map((type) => t.Literal(type))),
	size: t.Integer({ minimum: 1, maximum: MAX_ATTACHMENT_BYTES }),
});

const category = t.Object({
	id: t.String(),
	name: t.String(),
	slug: t.String(),
});

const attachment = t.Object({
	id: t.String(),
	name: t.String(),
	type: t.String(),
	size: t.Integer(),
});

const aspiration = t.Object({
	id: t.String(),
	title: t.String(),
	description: t.String(),
	isAnonymous: t.Boolean(),
	category,
	moderationStatus: t.String(),
	handlingStatus: t.Nullable(t.String()),
	rejectionReason: t.Nullable(t.String()),
	attachments: t.Array(attachment),
	createdAt: t.String(),
});

export const AspirationModel = {
	create: t.Object({
		title: t.String({ minLength: 1, maxLength: 120, pattern: "\\S" }),
		description: t.String({ minLength: 1, maxLength: 1000, pattern: "\\S" }),
		categoryId: t.String({ format: "uuid" }),
		isAnonymous: t.Optional(t.Boolean()),
		attachments: t.Array(attachmentMeta, { maxItems: MAX_ATTACHMENTS }),
		declaration: t.Literal(true),
	}),
	createResponse: t.Object({
		aspiration,
		uploads: t.Array(
			t.Object({
				attachmentId: t.String(),
				url: t.String(),
			}),
		),
	}),
	confirmParams: t.Object({ id: t.String({ format: "uuid" }) }),
	categories: t.Array(category),
	list: t.Array(
		t.Intersect([
			aspiration,
			t.Object({ voteCount: t.Number(), commentCount: t.Number() }),
		]),
	),
	message: t.Object({ message: t.String() }),
} as const;

export type AspirationCreateInput = UnwrapSchema<typeof AspirationModel.create>;
