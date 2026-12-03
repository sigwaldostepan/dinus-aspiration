ALTER TABLE "aspirations" ALTER COLUMN "moderation_status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "aspirations" ALTER COLUMN "moderation_status" SET DEFAULT 'pending_moderation'::text;--> statement-breakpoint
DROP TYPE "public"."aspiration_moderation_status";--> statement-breakpoint
CREATE TYPE "public"."aspiration_moderation_status" AS ENUM('pending_moderation', 'published', 'rejected');--> statement-breakpoint
ALTER TABLE "aspirations" ALTER COLUMN "moderation_status" SET DEFAULT 'pending_moderation'::"public"."aspiration_moderation_status";--> statement-breakpoint
ALTER TABLE "aspirations" ALTER COLUMN "moderation_status" SET DATA TYPE "public"."aspiration_moderation_status" USING "moderation_status"::"public"."aspiration_moderation_status";--> statement-breakpoint
ALTER TABLE "aspirations" ADD COLUMN "official_response" text;--> statement-breakpoint
ALTER TABLE "aspirations" ADD COLUMN "official_response_at" timestamp with time zone;