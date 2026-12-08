-- Existing rows get an unusable placeholder hash (bcrypt never matches it); the seed sets real ones.
ALTER TABLE "users" ADD COLUMN "password_hash" text NOT NULL DEFAULT '!';--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "password_hash" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "company" text;
