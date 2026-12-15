UPDATE "public"."profiles" SET "last_visited" = "last_active" WHERE "last_visited" IS NULL AND "last_active" IS NOT NULL;
