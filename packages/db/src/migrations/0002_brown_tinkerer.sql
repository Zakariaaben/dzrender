CREATE TYPE "public"."generation_type" AS ENUM('plan_2d_to_3d', 'facade_render', 'interior_iso', 'exterior_render');--> statement-breakpoint
ALTER TYPE "public"."aspect_ratio" ADD VALUE '9:16';--> statement-breakpoint
ALTER TABLE "generation" ADD COLUMN "type" "generation_type" NOT NULL;--> statement-breakpoint
ALTER TABLE "generation" ADD COLUMN "resolution" text DEFAULT '2K' NOT NULL;