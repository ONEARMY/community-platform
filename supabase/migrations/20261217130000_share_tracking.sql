CREATE TABLE IF NOT EXISTS "public"."share_codes" (
    "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "profile_id" bigint NOT NULL REFERENCES "public"."profiles"("id") ON DELETE CASCADE,
    "code" text NOT NULL,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    "tenant_id" text NOT NULL,
    UNIQUE ("profile_id", "tenant_id"),
    UNIQUE ("code", "tenant_id")
);

CREATE TABLE IF NOT EXISTS "public"."share_events" (
    "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "share_code_id" bigint NOT NULL REFERENCES "public"."share_codes"("id") ON DELETE CASCADE,
    "event" text NOT NULL,
    "method" text,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    "tenant_id" text NOT NULL,
    CONSTRAINT "check_share_event" CHECK (
        ("event" = 'visit' AND "method" IS NULL)
        OR ("event" = 'shared' AND "method" IN ('share_sheet', 'copy_message', 'copy_link'))
    )
);

CREATE INDEX "share_events_share_code_id_idx" ON "public"."share_events" ("share_code_id");

ALTER TABLE "public"."share_codes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."share_events" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation" ON "public"."share_codes"
AS PERMISSIVE FOR ALL TO public
USING ((tenant_id = ((current_setting('request.headers'::text, true))::json ->> 'x-tenant-id'::text)));

CREATE POLICY "tenant_isolation" ON "public"."share_events"
AS PERMISSIVE FOR ALL TO public
USING ((tenant_id = ((current_setting('request.headers'::text, true))::json ->> 'x-tenant-id'::text)));

GRANT INSERT, SELECT ON TABLE "public"."share_codes" TO "authenticated";
GRANT INSERT, SELECT ON TABLE "public"."share_events" TO "authenticated";
GRANT ALL ON TABLE "public"."share_codes" TO "service_role";
GRANT ALL ON TABLE "public"."share_events" TO "service_role";

CREATE OR REPLACE FUNCTION "public"."record_share_visit"("p_code" "text")
    RETURNS void
    LANGUAGE "sql"
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
  INSERT INTO share_events (share_code_id, event, tenant_id)
  SELECT id, 'visit', tenant_id
  FROM share_codes
  WHERE code = p_code
    AND tenant_id = ((current_setting('request.headers'::text, true))::json ->> 'x-tenant-id'::text);
$$;

REVOKE EXECUTE ON FUNCTION "public"."record_share_visit"("text") FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."record_share_visit"("text") TO "anon", "authenticated", "service_role";

ALTER TABLE "public"."new_member_checklist" DROP CONSTRAINT "new_member_checklist_step_check";

ALTER TABLE "public"."new_member_checklist" ADD CONSTRAINT "new_member_checklist_step_check" CHECK ("step" IN ('share_community', 'download_app', 'dismissed'));
