ALTER TABLE "imageTable" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "imageTable" ADD COLUMN "deleted_at" timestamp;