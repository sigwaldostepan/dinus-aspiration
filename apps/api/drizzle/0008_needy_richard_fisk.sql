CREATE TABLE "aspiration_comment_likes" (
	"comment_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "aspiration_comment_likes_comment_id_user_id_pk" PRIMARY KEY("comment_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "aspiration_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"aspiration_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"parent_id" uuid,
	"body" text NOT NULL,
	"is_anonymous" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "aspiration_status_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"aspiration_id" uuid NOT NULL,
	"handling_status" "aspiration_handling_status",
	"official_response" text,
	"actor_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "aspiration_votes" (
	"aspiration_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "aspiration_votes_aspiration_id_user_id_pk" PRIMARY KEY("aspiration_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "aspiration_comment_likes" ADD CONSTRAINT "aspiration_comment_likes_comment_id_aspiration_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."aspiration_comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspiration_comment_likes" ADD CONSTRAINT "aspiration_comment_likes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspiration_comments" ADD CONSTRAINT "aspiration_comments_aspiration_id_aspirations_id_fk" FOREIGN KEY ("aspiration_id") REFERENCES "public"."aspirations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspiration_comments" ADD CONSTRAINT "aspiration_comments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspiration_comments" ADD CONSTRAINT "aspiration_comments_parent_id_aspiration_comments_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."aspiration_comments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspiration_status_history" ADD CONSTRAINT "aspiration_status_history_aspiration_id_aspirations_id_fk" FOREIGN KEY ("aspiration_id") REFERENCES "public"."aspirations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspiration_status_history" ADD CONSTRAINT "aspiration_status_history_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspiration_votes" ADD CONSTRAINT "aspiration_votes_aspiration_id_aspirations_id_fk" FOREIGN KEY ("aspiration_id") REFERENCES "public"."aspirations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "aspiration_votes" ADD CONSTRAINT "aspiration_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "aspiration_comments_aspiration_id_idx" ON "aspiration_comments" USING btree ("aspiration_id");--> statement-breakpoint
CREATE INDEX "aspiration_status_history_aspiration_id_idx" ON "aspiration_status_history" USING btree ("aspiration_id");