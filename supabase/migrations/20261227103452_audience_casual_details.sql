CREATE OR REPLACE FUNCTION "public"."get_audience_casual_details"("p_tenant_id" "text")
    RETURNS jsonb
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  WITH accounts AS MATERIALIZED (
    SELECT
      p.id,
      p.last_active,
      p.last_visited,
      p.created_at,
      GREATEST(
        EXTRACT(YEAR FROM p.created_at)::integer,
        EXTRACT(YEAR FROM now())::integer - 3
      ) AS joined_year,
      COALESCE(np.is_unsubscribed, false) AS is_unsubscribed
    FROM get_audience_segments(p_tenant_id) s
    JOIN profiles p ON p.id = s.profile_id
    LEFT JOIN notifications_preferences np ON np.user_id = p.id
    WHERE s.segment = 'casual'
  ), recent_messages AS MATERIALIZED (
    SELECT receiver_id
    FROM messages
    WHERE tenant_id = p_tenant_id AND created_at >= now() - interval '90 days'
  )
  SELECT jsonb_build_object(
    'segment', 'casual',
    'last_active', jsonb_build_object(
      'days_91_to_180', COUNT(*) FILTER (WHERE last_active >= now() - interval '180 days'),
      'months_6_to_12', COUNT(*) FILTER (
        WHERE last_active < now() - interval '180 days'
          AND last_active >= now() - interval '12 months'
      ),
      'over_12_months', COUNT(*) FILTER (WHERE last_active < now() - interval '12 months'),
      'never', COUNT(*) FILTER (WHERE last_active IS NULL)
    ),
    'visited_recently', COUNT(*) FILTER (WHERE last_visited >= now() - interval '90 days'),
    'signed_up_recently', COUNT(*) FILTER (WHERE created_at >= now() - interval '90 days'),
    'were_active_before', COUNT(*) FILTER (WHERE last_active IS NOT NULL),
    'get_emails', COUNT(*) FILTER (WHERE NOT is_unsubscribed),
    'messages_received', COUNT(*) FILTER (WHERE id IN (SELECT receiver_id FROM recent_messages)),
    'joined_by_year', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object('year', y.joined_year, 'total', y.total)
        ORDER BY y.joined_year DESC
      )
      FROM (
        SELECT joined_year, COUNT(*) AS total
        FROM accounts
        GROUP BY joined_year
      ) y
    ), '[]'::jsonb)
  )
  FROM accounts;
$$;

CREATE OR REPLACE FUNCTION "public"."get_audience_details"("p_tenant_id" "text", "p_segment" "text")
    RETURNS jsonb
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  SELECT CASE p_segment
    WHEN 'active' THEN get_audience_active_details(p_tenant_id)
    WHEN 'members' THEN get_audience_members_details(p_tenant_id)
    WHEN 'core' THEN get_audience_core_details(p_tenant_id)
    WHEN 'casual' THEN get_audience_casual_details(p_tenant_id)
    ELSE jsonb_build_object('segment', p_segment)
  END;
$$;

REVOKE EXECUTE ON FUNCTION "public"."get_audience_casual_details"("text") FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_audience_casual_details"("text") TO "service_role";
