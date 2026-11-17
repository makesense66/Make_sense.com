CREATE TYPE "public"."guestbook_message_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TABLE "guestbook_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nickname" varchar(40) DEFAULT '匿名访客' NOT NULL,
	"content" varchar(500) NOT NULL,
	"status" "guestbook_message_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reviewed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "guestbook_messages_status_created_at_idx" ON "guestbook_messages" USING btree ("status","created_at" DESC NULLS LAST);