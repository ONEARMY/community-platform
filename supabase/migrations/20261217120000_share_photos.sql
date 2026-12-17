alter table "public"."tenant_settings" add column "share_photos" text[];

alter table "public"."tenant_settings" add column "share_message" text;

alter table "public"."tenant_settings" add constraint "check_share_photos_count" check ("share_photos" IS NULL OR cardinality("share_photos") <= 6);
