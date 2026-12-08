CREATE TYPE "public"."listing_status" AS ENUM('active', 'under_contract', 'sold');--> statement-breakpoint
CREATE TYPE "public"."listing_type" AS ENUM('sale', 'lease');--> statement-breakpoint
CREATE TYPE "public"."property_type" AS ENUM('retail', 'office', 'industrial', 'multifamily', 'land', 'hospitality', 'mixed_use');--> statement-breakpoint
CREATE TABLE "favorites" (
	"user_id" integer NOT NULL,
	"listing_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "favorites_user_id_listing_id_pk" PRIMARY KEY("user_id","listing_id")
);
--> statement-breakpoint
CREATE TABLE "listings" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"property_type" "property_type" NOT NULL,
	"listing_type" "listing_type" NOT NULL,
	"status" "listing_status" DEFAULT 'active' NOT NULL,
	"price" integer,
	"lease_rate_sqft_year" numeric(10, 2),
	"cap_rate" numeric(5, 2),
	"noi" integer,
	"building_size_sqft" integer,
	"lot_size_acres" numeric(10, 2),
	"year_built" integer,
	"address" text NOT NULL,
	"city" text NOT NULL,
	"state" varchar(2) NOT NULL,
	"zip" varchar(10) NOT NULL,
	"description" text NOT NULL,
	"image_urls" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"broker_name" text NOT NULL,
	"broker_company" text NOT NULL,
	"broker_phone" varchar(20) NOT NULL,
	"broker_email" varchar(255) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" varchar(255) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;