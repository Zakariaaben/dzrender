CREATE TYPE "public"."contact_status" AS ENUM('unread', 'read', 'replied');--> statement-breakpoint
CREATE TYPE "public"."contact_subject" AS ENUM('general', 'support', 'billing', 'student');--> statement-breakpoint
CREATE TYPE "public"."generation_status" AS ENUM('pending', 'processing', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."image_role" AS ENUM('source', 'additional', 'result');--> statement-breakpoint
CREATE TYPE "public"."transaction_status" AS ENUM('SUCCESS', 'FAILED', 'PENDING', 'EXPIRED', 'CANCELED');--> statement-breakpoint
CREATE TYPE "public"."transaction_type" AS ENUM('PURCHASE', 'GENERATION_COST', 'REFUND');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('pending', 'paid', 'failed', 'expired', 'canceled');--> statement-breakpoint
CREATE TYPE "public"."student_verification_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	"impersonated_by" text,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean NOT NULL,
	"image" text,
	"credits" integer DEFAULT 0,
	"role" text DEFAULT 'user',
	"banned" boolean DEFAULT false,
	"ban_reason" text,
	"ban_expires" timestamp,
	"is_student" boolean DEFAULT false,
	"student_verified_at" timestamp,
	"student_expires_at" timestamp,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "contact" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"subject" "contact_subject" NOT NULL,
	"message" text NOT NULL,
	"status" "contact_status" DEFAULT 'unread' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"read_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "generation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"project_id" uuid,
	"parent_id" uuid,
	"type" text NOT NULL,
	"model_id" text NOT NULL,
	"resolution" text DEFAULT '2K' NOT NULL,
	"aspect_ratio" text,
	"presets" jsonb,
	"prompt" text,
	"cost" integer DEFAULT 1 NOT NULL,
	"status" "generation_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "generation_image" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"generation_id" uuid NOT NULL,
	"image_url" text NOT NULL,
	"role" "image_role" NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "generation_metrics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"generation_id" uuid NOT NULL,
	"model_id" text NOT NULL,
	"input_tokens" integer NOT NULL,
	"output_tokens" integer NOT NULL,
	"total_tokens" integer NOT NULL,
	"price_input_per_1m" integer NOT NULL,
	"price_output_per_1m" integer NOT NULL,
	"cost_cents" integer NOT NULL,
	"processing_time_ms" integer NOT NULL,
	"image_size_bytes" integer NOT NULL,
	"attempt_number" integer DEFAULT 1 NOT NULL,
	"recorded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "project" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"global_prompt" text,
	"expires_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "transaction" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"amount" integer NOT NULL,
	"type" "transaction_type" NOT NULL,
	"status" "transaction_status" DEFAULT 'SUCCESS' NOT NULL,
	"reference_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"chargily_checkout_id" text NOT NULL,
	"pack_id" text NOT NULL,
	"credits" integer NOT NULL,
	"amount_dzd" integer NOT NULL,
	"discount_dzd" integer DEFAULT 0,
	"amount_paid_dzd" integer NOT NULL,
	"status" "payment_status" NOT NULL,
	"chargily_metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"paid_at" timestamp,
	CONSTRAINT "payment_chargily_checkout_id_unique" UNIQUE("chargily_checkout_id")
);
--> statement-breakpoint
CREATE TABLE "metrics_daily" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"date" date NOT NULL,
	"model_id" text NOT NULL,
	"generation_count" integer DEFAULT 0 NOT NULL,
	"success_count" integer DEFAULT 0 NOT NULL,
	"failed_count" integer DEFAULT 0 NOT NULL,
	"total_input_tokens" integer DEFAULT 0 NOT NULL,
	"total_output_tokens" integer DEFAULT 0 NOT NULL,
	"total_cost_cents" integer DEFAULT 0 NOT NULL,
	"total_processing_time_ms" integer DEFAULT 0 NOT NULL,
	"total_image_size_bytes" bigint DEFAULT 0 NOT NULL,
	"total_credits_spent" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "metrics_daily_date_model_unique" UNIQUE("date","model_id")
);
--> statement-breakpoint
CREATE TABLE "student_verification_request" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"status" "student_verification_status" DEFAULT 'pending' NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"certificate_url" text NOT NULL,
	"student_card_url" text NOT NULL,
	"university" text NOT NULL,
	"field_of_study" text NOT NULL,
	"rejection_reason" text,
	"can_resubmit" boolean DEFAULT false NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generation" ADD CONSTRAINT "generation_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generation" ADD CONSTRAINT "generation_project_id_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generation" ADD CONSTRAINT "generation_parent_id_generation_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."generation"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generation_image" ADD CONSTRAINT "generation_image_generation_id_generation_id_fk" FOREIGN KEY ("generation_id") REFERENCES "public"."generation"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generation_metrics" ADD CONSTRAINT "generation_metrics_generation_id_generation_id_fk" FOREIGN KEY ("generation_id") REFERENCES "public"."generation"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project" ADD CONSTRAINT "project_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction" ADD CONSTRAINT "transaction_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment" ADD CONSTRAINT "payment_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_verification_request" ADD CONSTRAINT "student_verification_request_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_verification_request" ADD CONSTRAINT "student_verification_request_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_contact_created" ON "contact" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_contact_status" ON "contact" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_generation_user_created" ON "generation" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_generation_project" ON "generation" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "idx_generation_status" ON "generation" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_generation_parent" ON "generation" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "idx_project_user" ON "project" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_project_expires" ON "project" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "idx_transaction_user_created" ON "transaction" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_transaction_reference" ON "transaction" USING btree ("reference_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_transaction_unique_purchase" ON "transaction" USING btree ("reference_id","type","status");--> statement-breakpoint
CREATE INDEX "idx_payment_user" ON "payment" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_payment_status" ON "payment" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_payment_paid_at" ON "payment" USING btree ("paid_at");--> statement-breakpoint
CREATE INDEX "metrics_daily_date_idx" ON "metrics_daily" USING btree ("date");--> statement-breakpoint
CREATE INDEX "idx_student_verification_user" ON "student_verification_request" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_student_verification_status" ON "student_verification_request" USING btree ("status");