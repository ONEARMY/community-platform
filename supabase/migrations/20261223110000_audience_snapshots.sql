ALTER TABLE "public"."audience_snapshots" DROP COLUMN "highlights";

CREATE OR REPLACE FUNCTION "public"."save_audience_snapshots"()
    RETURNS void
    LANGUAGE "sql" SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  INSERT INTO audience_snapshots (snapshot_date, summary, tenant_id)
  SELECT
    current_date,
    get_audience_summary(t.tenant_id),
    t.tenant_id
  FROM (SELECT DISTINCT tenant_id FROM tenant_settings) t
  ON CONFLICT (snapshot_date, tenant_id) DO NOTHING;
$$;

REVOKE EXECUTE ON FUNCTION "public"."save_audience_snapshots"() FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."save_audience_snapshots"() TO "service_role";

CREATE EXTENSION IF NOT EXISTS "pg_cron" WITH SCHEMA "pg_catalog";

SELECT cron.schedule(
  'save-audience-snapshots',
  '5 0 * * *',
  $$ SELECT public.save_audience_snapshots(); $$
);
