BEGIN;

ALTER TABLE "knowledge_group" ADD COLUMN "account_id" bigint NOT NULL;--> statement-breakpoint
ALTER TABLE "knowledge_source" ADD COLUMN "account_id" bigint NOT NULL;--> statement-breakpoint
ALTER TABLE "knowledge_group" ADD CONSTRAINT "knowledge_group_account_id_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "knowledge_source" ADD CONSTRAINT "knowledge_source_account_id_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;

COMMIT;