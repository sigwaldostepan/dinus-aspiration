UPDATE "aspirations" SET "published_at" = "created_at" WHERE "published_at" IS NULL;--> statement-breakpoint
UPDATE "aspirations" SET "handling_status" = 'rejected' WHERE "moderation_status" = 'rejected';--> statement-breakpoint
UPDATE "aspirations" SET "handling_status" = 'accepted' WHERE "handling_status" IS NULL;
