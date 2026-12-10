CREATE TYPE "public"."worker_run_status" AS ENUM('success', 'partial', 'failed', 'skipped');--> statement-breakpoint
CREATE TABLE "worker_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"worker_name" text NOT NULL,
	"trigger" text NOT NULL,
	"status" "worker_run_status" NOT NULL,
	"success" boolean NOT NULL,
	"processed" integer DEFAULT 0 NOT NULL,
	"failed" integer DEFAULT 0 NOT NULL,
	"deferred" integer DEFAULT 0 NOT NULL,
	"error_message" text,
	"started_at" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone NOT NULL,
	"duration_ms" integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX "worker_runs_name_finished_at_idx" ON "worker_runs" USING btree ("worker_name","finished_at");