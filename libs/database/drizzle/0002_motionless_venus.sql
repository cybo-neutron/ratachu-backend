BEGIN;

CREATE TYPE "public"."verification_status" AS ENUM('VERIFIED', 'PENDING', 'REJECTED');--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "verification_status" "verification_status" DEFAULT 'PENDING' NOT NULL;

COMMIT;