CREATE TYPE "public"."aspiration_handling_status" AS ENUM('accepted', 'under_review', 'in_progress', 'completed');--> statement-breakpoint
CREATE TYPE "public"."aspiration_moderation_status" AS ENUM('pending_moderation', 'published', 'rejected', 'needs_review');--> statement-breakpoint
CREATE TABLE "aspiration_attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"aspiration_id" uuid NOT NULL,
	"storage_key" text NOT NULL,
	"original_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"uploaded_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "aspiration_attachments_storage_key_unique" UNIQUE("storage_key")
);
--> statement-breakpoint
CREATE TABLE "aspiration_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "aspiration_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "aspirations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"moderation_status" "aspiration_moderation_status" DEFAULT 'pending_moderation' NOT NULL,
	"handling_status" "aspiration_handling_status",
	"rejection_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "aspiration_attachments" ADD CONSTRAINT "aspiration_attachments_aspiration_id_aspirations_id_fk" FOREIGN KEY ("aspiration_id") REFERENCES "public"."aspirations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspirations" ADD CONSTRAINT "aspirations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspirations" ADD CONSTRAINT "aspirations_category_id_aspiration_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."aspiration_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "aspiration_attachments_aspiration_id_idx" ON "aspiration_attachments" USING btree ("aspiration_id");--> statement-breakpoint
CREATE INDEX "aspirations_user_id_idx" ON "aspirations" USING btree ("user_id");