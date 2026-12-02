ALTER TABLE "aspirations" ALTER COLUMN "handling_status" SET DEFAULT 'accepted';--> statement-breakpoint
ALTER TABLE "aspirations" ALTER COLUMN "handling_status" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "aspirations" DROP COLUMN "moderation_status";--> statement-breakpoint
DROP TYPE "public"."aspiration_moderation_status";