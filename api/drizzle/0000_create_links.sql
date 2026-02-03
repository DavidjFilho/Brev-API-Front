CREATE TABLE IF NOT EXISTS "links" (
  "id" serial PRIMARY KEY NOT NULL,
  "short_code" varchar(32) NOT NULL,
  "original_url" text NOT NULL,
  "access_count" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "links_short_code_unique" UNIQUE("short_code")
);
CREATE INDEX IF NOT EXISTS "links_created_at_idx" ON "links" ("created_at");

