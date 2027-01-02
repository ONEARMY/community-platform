set check_function_bodies = off;

DROP FUNCTION IF EXISTS public.get_admin_ambassador_stats(text, integer, integer, integer);

CREATE OR REPLACE FUNCTION public.get_admin_ambassador_stats(p_tenant_id text, p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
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
      COALESCE(e.visits, 0) AS visits,
      COALESCE(r.supporters, 0) AS supporters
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
    LEFT JOIN (
      SELECT ambassador_profile_id, COUNT(*) AS supporters
      FROM referrals
      WHERE tenant_id = p_tenant_id
      GROUP BY ambassador_profile_id
    ) r ON r.ambassador_profile_id = a.profile_id
    WHERE a.tenant_id = p_tenant_id
  )
  SELECT jsonb_build_object(
    'codes', (SELECT COUNT(*) FROM codes),
    'shared', (SELECT COUNT(*) FROM codes WHERE shares > 0),
    'opened', (SELECT COUNT(*) FROM codes WHERE visits > 0),
    'supporters', (SELECT COALESCE(SUM(supporters), 0) FROM codes),
    'weekly', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('week_start', w.week_start, 'total', COALESCE(c.total, 0)) ORDER BY w.week_start)
      FROM (
        SELECT generate_series(
          date_trunc('week', now() AT TIME ZONE 'utc') - interval '11 weeks',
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
      SELECT jsonb_agg(to_jsonb(m) ORDER BY supporters DESC, visits DESC, shares DESC, created_at DESC, profile_id)
      FROM (
        SELECT * FROM codes
        ORDER BY supporters DESC, visits DESC, shares DESC, created_at DESC, profile_id
        LIMIT p_limit OFFSET p_offset
      ) m
    ), '[]'::jsonb)
  );
$function$
;

REVOKE EXECUTE ON FUNCTION "public"."get_admin_ambassador_stats"("text", integer, integer) FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_admin_ambassador_stats"("text", integer, integer) TO "service_role";
