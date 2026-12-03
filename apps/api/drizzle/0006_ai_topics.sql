CREATE TABLE "ai_topics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"label" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ai_topics_label_unique" UNIQUE("label")
);
--> statement-breakpoint
CREATE TABLE "aspiration_topics" (
	"aspiration_id" uuid PRIMARY KEY NOT NULL,
	"topic_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "aspirations" ADD COLUMN "published_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "aspiration_topics" ADD CONSTRAINT "aspiration_topics_aspiration_id_aspirations_id_fk" FOREIGN KEY ("aspiration_id") REFERENCES "public"."aspirations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspiration_topics" ADD CONSTRAINT "aspiration_topics_topic_id_ai_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."ai_topics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
UPDATE "aspirations" SET "published_at" = "updated_at" WHERE "moderation_status" = 'published' AND "published_at" IS NULL;