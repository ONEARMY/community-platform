CREATE OR REPLACE FUNCTION public.get_admin_share_stats(p_tenant_id text, p_weeks integer DEFAULT 12, p_top integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  SELECT jsonb_build_object(
    'shares', (SELECT COUNT(*) FROM share_events WHERE tenant_id = p_tenant_id AND event = 'shared'),
    'visits', (SELECT COUNT(*) FROM share_events WHERE tenant_id = p_tenant_id AND event = 'visit'),
    'sharers', (SELECT COUNT(DISTINCT profile_id) FROM share_events WHERE tenant_id = p_tenant_id AND event = 'shared'),
    'weekly', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('week_start', w.week_start, 'shares', COALESCE(c.shares, 0), 'visits', COALESCE(c.visits, 0)) ORDER BY w.week_start)
      FROM (
        SELECT generate_series(
          date_trunc('week', now() AT TIME ZONE 'utc') - make_interval(weeks => GREATEST(p_weeks, 1) - 1),
          date_trunc('week', now() AT TIME ZONE 'utc'),
          interval '1 week'
        )::date AS week_start
      ) w
      LEFT JOIN (
        SELECT
          date_trunc('week', created_at AT TIME ZONE 'utc')::date AS week_start,
          COUNT(*) FILTER (WHERE event = 'shared') AS shares,
          COUNT(*) FILTER (WHERE event = 'visit') AS visits
        FROM share_events
        WHERE tenant_id = p_tenant_id
        GROUP BY 1
      ) c ON c.week_start = w.week_start
    ), '[]'::jsonb),
    'methods', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('method', method, 'total', total) ORDER BY total DESC, method)
      FROM (
        SELECT method, COUNT(*) AS total
        FROM share_events
        WHERE tenant_id = p_tenant_id AND event = 'shared'
        GROUP BY 1
      ) m
    ), '[]'::jsonb),
    'top_members', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('profile_id', profile_id, 'username', username, 'display_name', display_name, 'shares', shares, 'visits', visits) ORDER BY visits DESC, shares DESC, profile_id)
      FROM (
        SELECT
          p.id AS profile_id,
          p.username,
          p.display_name,
          COUNT(*) FILTER (WHERE e.event = 'shared') AS shares,
          COUNT(*) FILTER (WHERE e.event = 'visit') AS visits
        FROM share_events e
        JOIN profiles p ON p.id = e.profile_id
        WHERE e.tenant_id = p_tenant_id
        GROUP BY p.id
        ORDER BY visits DESC, shares DESC, p.id
        LIMIT GREATEST(p_top, 1)
      ) t
    ), '[]'::jsonb)
  );
$function$
;

REVOKE EXECUTE ON FUNCTION "public"."get_admin_share_stats"("text", integer, integer) FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_admin_share_stats"("text", integer, integer) TO "service_role";
