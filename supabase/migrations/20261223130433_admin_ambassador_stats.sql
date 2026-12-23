CREATE OR REPLACE FUNCTION public.get_admin_ambassador_stats(p_tenant_id text, p_weeks integer DEFAULT 12, p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH codes AS (
    SELECT
      a.profile_id,
      a.code,
      a.created_at,
      p.username,
      p.display_name,
      COALESCE(e.shares, 0) AS shares,
      COALESCE(e.visits, 0) AS visits
    FROM ambassador_codes a
    JOIN profiles p ON p.id = a.profile_id
    LEFT JOIN (
      SELECT
        profile_id,
        COUNT(*) FILTER (WHERE event = 'shared') AS shares,
        COUNT(*) FILTER (WHERE event = 'visit') AS visits
      FROM share_events
      WHERE tenant_id = p_tenant_id
      GROUP BY profile_id
    ) e ON e.profile_id = a.profile_id
    WHERE a.tenant_id = p_tenant_id
  )
  SELECT jsonb_build_object(
    'codes', (SELECT COUNT(*) FROM codes),
    'shared', (SELECT COUNT(*) FROM codes WHERE shares > 0),
    'opened', (SELECT COUNT(*) FROM codes WHERE visits > 0),
    'weekly', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('week_start', w.week_start, 'total', COALESCE(c.total, 0)) ORDER BY w.week_start)
      FROM (
        SELECT generate_series(
          date_trunc('week', now() AT TIME ZONE 'utc') - make_interval(weeks => GREATEST(p_weeks, 1) - 1),
          date_trunc('week', now() AT TIME ZONE 'utc'),
          interval '1 week'
        )::date AS week_start
      ) w
      LEFT JOIN (
        SELECT date_trunc('week', created_at AT TIME ZONE 'utc')::date AS week_start, COUNT(*) AS total
        FROM codes
        GROUP BY 1
      ) c ON c.week_start = w.week_start
    ), '[]'::jsonb),
    'members', COALESCE((
      SELECT jsonb_agg(to_jsonb(m) ORDER BY visits DESC, shares DESC, created_at DESC, profile_id)
      FROM (
        SELECT * FROM codes
        ORDER BY visits DESC, shares DESC, created_at DESC, profile_id
        LIMIT p_limit OFFSET p_offset
      ) m
    ), '[]'::jsonb)
  );
$function$
;

REVOKE EXECUTE ON FUNCTION "public"."get_admin_ambassador_stats"("text", integer, integer, integer) FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_admin_ambassador_stats"("text", integer, integer, integer) TO "service_role";
