ALTER TABLE "public"."academy_pages" ADD COLUMN "previous_slugs" "text"[] DEFAULT '{}'::"text"[] NOT NULL;
