ALTER TABLE "generation" ADD COLUMN "regeneration_of" uuid;--> statement-breakpoint
ALTER TABLE "generation" ADD COLUMN "regeneration_mode" text;--> statement-breakpoint
ALTER TABLE "generation" ADD CONSTRAINT "generation_regeneration_of_generation_id_fk" FOREIGN KEY ("regeneration_of") REFERENCES "public"."generation"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_generation_regeneration_of" ON "generation" USING btree ("regeneration_of");