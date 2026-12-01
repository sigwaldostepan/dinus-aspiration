import {
	type AnyPgColumn,
	boolean,
	index,
	integer,
	pgEnum,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["user", "admin"]);
export const sessionApp = pgEnum("session_app", ["web", "admin"]);
export const aspirationModerationStatus = pgEnum("aspiration_moderation_status", [
	"pending_moderation",
	"published",
	"rejected",
]);
export const aspirationHandlingStatus = pgEnum("aspiration_handling_status", [
	"accepted",
	"under_review",
	"in_progress",
	"completed",
]);

export const users = pgTable("users", {
	id: uuid("id").primaryKey().defaultRandom(),
	email: text("email").notNull().unique(),
	name: text("name").notNull(),
	role: userRole("role").notNull().default("user"),
	passwordHash: text("password_hash").notNull(),
	failedAttempts: integer("failed_attempts").notNull().default(0),
	lockedUntil: timestamp("locked_until", { withTimezone: true }),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

export const rateLimits = pgTable("rate_limits", {
	key: text("key").primaryKey(),
	count: integer("count").notNull(),
	resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export const sessions = pgTable(
	"sessions",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: uuid("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		app: sessionApp("app").notNull(),
		tokenHash: text("token_hash").notNull().unique(),
		remember: boolean("remember").notNull().default(true),
		expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [index("sessions_user_id_idx").on(table.userId)],
);

export const aspirationCategories = pgTable("aspiration_categories", {
	id: uuid("id").primaryKey().defaultRandom(),
	name: text("name").notNull(),
	slug: text("slug").notNull().unique(),
	description: text("description").notNull().default(""),
	sortOrder: integer("sort_order").notNull().default(0),
	active: boolean("active").notNull().default(true),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

export const aspirations = pgTable(
	"aspirations",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: uuid("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		categoryId: uuid("category_id")
			.notNull()
			.references(() => aspirationCategories.id),
		title: text("title").notNull(),
		description: text("description").notNull(),
		isAnonymous: boolean("is_anonymous").notNull().default(false),
		moderationStatus: aspirationModerationStatus("moderation_status")
			.notNull()
			.default("pending_moderation"),
		handlingStatus: aspirationHandlingStatus("handling_status"),
		rejectionReason: text("rejection_reason"),
		officialResponse: text("official_response"),
		officialResponseAt: timestamp("official_response_at", { withTimezone: true }),
		publishedAt: timestamp("published_at", { withTimezone: true }),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [index("aspirations_user_id_idx").on(table.userId)],
);

export const aiTopics = pgTable("ai_topics", {
	id: uuid("id").primaryKey().defaultRandom(),
	label: text("label").notNull().unique(),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

export const aspirationTopics = pgTable("aspiration_topics", {
	aspirationId: uuid("aspiration_id")
		.primaryKey()
		.references(() => aspirations.id, { onDelete: "cascade" }),
	topicId: uuid("topic_id")
		.notNull()
		.references(() => aiTopics.id, { onDelete: "cascade" }),
	createdAt: timestamp("created_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

export const aspirationAttachments = pgTable(
	"aspiration_attachments",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		aspirationId: uuid("aspiration_id")
			.notNull()
			.references(() => aspirations.id, { onDelete: "cascade" }),
		storageKey: text("storage_key").notNull().unique(),
		originalName: text("original_name").notNull(),
		mimeType: text("mime_type").notNull(),
		sizeBytes: integer("size_bytes").notNull(),
		uploadedAt: timestamp("uploaded_at", { withTimezone: true }),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [index("aspiration_attachments_aspiration_id_idx").on(table.aspirationId)],
);

export const aspirationVotes = pgTable(
	"aspiration_votes",
	{
		aspirationId: uuid("aspiration_id")
			.notNull()
			.references(() => aspirations.id, { onDelete: "cascade" }),
		userId: uuid("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [primaryKey({ columns: [table.aspirationId, table.userId] })],
);

export const aspirationComments = pgTable(
	"aspiration_comments",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		aspirationId: uuid("aspiration_id")
			.notNull()
			.references(() => aspirations.id, { onDelete: "cascade" }),
		userId: uuid("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		parentId: uuid("parent_id").references((): AnyPgColumn => aspirationComments.id, {
			onDelete: "cascade",
		}),
		body: text("body").notNull(),
		isAnonymous: boolean("is_anonymous").notNull().default(false),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [index("aspiration_comments_aspiration_id_idx").on(table.aspirationId)],
);

export const aspirationCommentLikes = pgTable(
	"aspiration_comment_likes",
	{
		commentId: uuid("comment_id")
			.notNull()
			.references(() => aspirationComments.id, { onDelete: "cascade" }),
		userId: uuid("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [primaryKey({ columns: [table.commentId, table.userId] })],
);

export const aspirationStatusHistory = pgTable(
	"aspiration_status_history",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		aspirationId: uuid("aspiration_id")
			.notNull()
			.references(() => aspirations.id, { onDelete: "cascade" }),
		handlingStatus: aspirationHandlingStatus("handling_status"),
		officialResponse: text("official_response"),
		actorId: uuid("actor_id").references(() => users.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [index("aspiration_status_history_aspiration_id_idx").on(table.aspirationId)],
);

