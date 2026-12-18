alter table "public"."tenant_settings" add column "grow_photos" text[];

alter table "public"."tenant_settings" add column "share_message" text;

alter table "public"."tenant_settings" add constraint "check_grow_photos_count" check ("grow_photos" IS NULL OR cardinality("grow_photos") <= 6);
