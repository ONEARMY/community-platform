CREATE OR REPLACE FUNCTION "public"."save_audience_snapshots"()
    RETURNS void
    LANGUAGE "sql" SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  INSERT INTO audience_snapshots (snapshot_date, summary, highlights, tenant_id)
  SELECT
    current_date,
    get_audience_summary(t.tenant_id),
    jsonb_build_object(
      'members_no_username', coalesce((get_audience_details(t.tenant_id, 'members') -> 'signup' ->> 'no_username')::int, 0),
      'casual_visited_recently', coalesce((get_audience_details(t.tenant_id, 'casual') ->> 'visited_recently')::int, 0),
      'quiet_spaces', coalesce((get_audience_details(t.tenant_id, 'active') ->> 'quiet_spaces')::int, 0)
    ),
    t.tenant_id
  FROM (SELECT DISTINCT tenant_id FROM tenant_settings) t
  ON CONFLICT (snapshot_date, tenant_id) DO NOTHING;
$$;

CREATE OR REPLACE FUNCTION "public"."get_audience_change"("p_tenant_id" "text")
    RETURNS jsonb
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  WITH base AS (
    SELECT snapshot_date, summary
    FROM audience_snapshots
    WHERE tenant_id = p_tenant_id AND snapshot_date <= current_date - 30
    ORDER BY snapshot_date DESC
    LIMIT 1
  ),
  cur AS (SELECT get_audience_summary(p_tenant_id) AS summary),
  counts AS (
    SELECT s ->> 'segment' AS segment, (s ->> 'count')::int AS now_count, 0 AS then_count
    FROM cur, jsonb_array_elements(cur.summary -> 'segments') s
    UNION ALL
    SELECT s ->> 'segment', 0, (s ->> 'count')::int
    FROM base, jsonb_array_elements(base.summary -> 'segments') s
  )
  SELECT jsonb_build_object(
    'since', base.snapshot_date,
    'total', (cur.summary ->> 'total')::int - (base.summary ->> 'total')::int,
    'segments', coalesce((
      SELECT jsonb_agg(jsonb_build_object('segment', segment, 'change', n) ORDER BY segment)
      FROM (SELECT segment, sum(now_count) - sum(then_count) AS n FROM counts GROUP BY segment) c
    ), '[]'::jsonb)
  )
  FROM base, cur;
$$;

REVOKE EXECUTE ON FUNCTION "public"."save_audience_snapshots"() FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."save_audience_snapshots"() TO "service_role";
REVOKE EXECUTE ON FUNCTION "public"."get_audience_change"("text") FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_audience_change"("text") TO "service_role";

CREATE EXTENSION IF NOT EXISTS "pg_cron" WITH SCHEMA "pg_catalog";

SELECT cron.schedule(
  'save-audience-snapshots',
  '5 0 * * *',
  $$ SELECT public.save_audience_snapshots(); $$
);
