CREATE OR REPLACE FUNCTION "public"."get_audience_active_details"("p_tenant_id" "text")
    RETURNS jsonb
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  WITH types AS (
    SELECT id, name, display_name, "order", COUNT(*) OVER () > 1 AS has_profile_types
    FROM profile_types
    WHERE tenant_id = p_tenant_id
  ), accounts AS MATERIALIZED (
    SELECT
      p.id,
      COALESCE(t.id, (SELECT id FROM types WHERE name = 'member' LIMIT 1)) AS type_id,
      COALESCE(t.has_profile_types AND t.name <> 'member', false) AS is_other_type,
      COALESCE(p.last_active >= now() - interval '90 days', false) AS is_active
    FROM get_audience_segments(p_tenant_id) s
    JOIN profiles p ON p.id = s.profile_id
    LEFT JOIN types t ON t.id = p.profile_type
    WHERE s.segment = 'active'
  ), content AS (
    SELECT 'comments' AS type, created_by, created_at AS shared_at
    FROM comments
    WHERE tenant_id = p_tenant_id AND deleted IS NOT TRUE
    UNION ALL
    SELECT 'questions', created_by, COALESCE(published_at, created_at)
    FROM questions
    WHERE tenant_id = p_tenant_id AND deleted IS NOT TRUE AND is_draft IS NOT TRUE
    UNION ALL
    SELECT 'projects', created_by, COALESCE(published_at, created_at)
    FROM projects
    WHERE tenant_id = p_tenant_id AND deleted IS NOT TRUE AND is_draft IS NOT TRUE
    UNION ALL
    SELECT 'research', created_by, COALESCE(published_at, created_at)
    FROM research
    WHERE tenant_id = p_tenant_id AND deleted IS NOT TRUE AND is_draft IS NOT TRUE
    UNION ALL
    SELECT 'research_updates', created_by, COALESCE(published_at, created_at)
    FROM research_updates
    WHERE tenant_id = p_tenant_id AND deleted IS NOT TRUE AND is_draft IS NOT TRUE
    UNION ALL
    SELECT 'remakes', created_by, created_at
    FROM remakes
    WHERE tenant_id = p_tenant_id
  ), contributions AS MATERIALIZED (
    SELECT c.type, c.created_by
    FROM content c
    JOIN accounts a ON a.id = c.created_by
    WHERE c.shared_at >= now() - interval '90 days'
  ), recent_messages AS MATERIALIZED (
    SELECT sender_id, receiver_id
    FROM messages
    WHERE tenant_id = p_tenant_id AND created_at >= now() - interval '90 days'
  ), activity AS MATERIALIZED (
    SELECT
      a.*,
      a.id IN (SELECT created_by FROM contributions) AS contributed,
      a.id IN (SELECT sender_id FROM recent_messages) AS sent,
      a.id IN (SELECT receiver_id FROM recent_messages WHERE receiver_id IS NOT NULL) AS received
    FROM accounts a
  )
  SELECT jsonb_build_object(
    'segment', 'active',
    'reasons', jsonb_build_object(
      'active_member_profile', COUNT(*) FILTER (WHERE NOT is_other_type),
      'other_profile_type', COUNT(*) FILTER (WHERE is_other_type)
    ),
    'contributors', COUNT(*) FILTER (WHERE contributed),
    'other_actions_only', COUNT(*) FILTER (WHERE is_active AND NOT contributed),
    'quiet_spaces', COUNT(*) FILTER (WHERE is_other_type AND NOT is_active),
    'messages', jsonb_build_object(
      'sent', COUNT(*) FILTER (WHERE sent),
      'received', COUNT(*) FILTER (WHERE received),
      'both', COUNT(*) FILTER (WHERE sent AND received)
    ),
    'by_profile_type', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'profile_type_id', r.id,
          'name', r.name,
          'display_name', r.display_name,
          'accounts', r.accounts,
          'active', r.active,
          'contributed', r.contributed,
          'messaged', r.messaged
        )
        ORDER BY r."order", r.id
      )
      FROM (
        SELECT
          t.id,
          t.name,
          t.display_name,
          t."order",
          COUNT(x.id) AS accounts,
          COUNT(x.id) FILTER (WHERE x.is_active) AS active,
          COUNT(x.id) FILTER (WHERE x.contributed) AS contributed,
          COUNT(x.id) FILTER (WHERE x.sent OR x.received) AS messaged
        FROM types t
        LEFT JOIN activity x ON x.type_id = t.id
        WHERE t.has_profile_types
        GROUP BY t.id, t.name, t.display_name, t."order"
      ) r
    ), '[]'::jsonb),
    'contributions_by_type', (
      SELECT jsonb_build_object(
        'comments', COUNT(*) FILTER (WHERE type = 'comments'),
        'questions', COUNT(*) FILTER (WHERE type = 'questions'),
        'projects', COUNT(*) FILTER (WHERE type = 'projects'),
        'research_updates', COUNT(*) FILTER (WHERE type = 'research_updates'),
        'remakes', COUNT(*) FILTER (WHERE type = 'remakes')
      )
      FROM contributions
    )
  )
  FROM activity;
$$;

CREATE OR REPLACE FUNCTION "public"."get_audience_members_details"("p_tenant_id" "text")
    RETURNS jsonb
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  WITH accounts AS MATERIALIZED (
    SELECT
      p.id,
      COALESCE(btrim(p.username), '') = '' AS no_username,
      CASE
        WHEN sub.status = 'paused' THEN 'paused'
        WHEN sub.cancel_at IS NOT NULL THEN 'set_to_end'
        WHEN sub.pause_scheduled_at IS NOT NULL THEN 'pause_planned'
        ELSE 'active'
      END AS status,
      COALESCE(sub.tier_badge_id, held.badge_id) AS tier_badge_id,
      COALESCE(paid.first_paid_at, p.created_at) AS joined_at
    FROM get_audience_segments(p_tenant_id) s
    JOIN profiles p ON p.id = s.profile_id
    LEFT JOIN LATERAL (
      SELECT ss.status, ss.cancel_at, ss.pause_scheduled_at, ss.tier_badge_id
      FROM stripe_subscriptions ss
      WHERE ss.tenant_id = p_tenant_id
        AND ss.auth_id = p.auth_id
        AND (
          ss.status = 'paused'
          OR (ss.status = 'active' AND (ss.cancel_at IS NULL OR ss.cancel_at > now()))
        )
      ORDER BY ss.status = 'active' DESC, ss.cancel_at DESC NULLS FIRST, ss.id DESC
      LIMIT 1
    ) sub ON true
    LEFT JOIN LATERAL (
      SELECT MIN(ss.first_paid_at) AS first_paid_at
      FROM stripe_subscriptions ss
      WHERE ss.tenant_id = p_tenant_id AND ss.auth_id = p.auth_id
    ) paid ON true
    LEFT JOIN LATERAL (
      SELECT pb.id AS badge_id
      FROM profile_badges_relations pbr
      JOIN profile_badges pb ON pb.id = pbr.profile_badge_id AND pb.tenant_id = p_tenant_id
      WHERE pbr.profile_id = p.id
        AND pbr.tenant_id = p_tenant_id
        AND (
          pb.name = 'pro'
          OR EXISTS (
            SELECT 1 FROM stripe_tier_config stc
            WHERE stc.tenant_id = p_tenant_id AND stc.badge_id = pb.id
          )
        )
      ORDER BY pb.premium_tier DESC NULLS LAST, pb.id
      LIMIT 1
    ) held ON true
    WHERE s.segment = 'members'
  ), recent_messages AS MATERIALIZED (
    SELECT sender_id, receiver_id
    FROM messages
    WHERE tenant_id = p_tenant_id AND created_at >= now() - interval '90 days'
  )
  SELECT jsonb_build_object(
    'segment', 'members',
    'by_status', jsonb_build_object(
      'active', COUNT(*) FILTER (WHERE status = 'active'),
      'pause_planned', COUNT(*) FILTER (WHERE status = 'pause_planned'),
      'paused', COUNT(*) FILTER (WHERE status = 'paused'),
      'set_to_end', COUNT(*) FILTER (WHERE status = 'set_to_end')
    ),
    'by_tier', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'badge_id', t.id,
          'badge_name', t.name,
          'display_name', t.display_name,
          'total', t.total
        )
        ORDER BY t.premium_tier NULLS LAST, t.id
      )
      FROM (
        SELECT pb.id, pb.name, pb.display_name, pb.premium_tier, COUNT(a.id) AS total
        FROM profile_badges pb
        LEFT JOIN accounts a ON a.tier_badge_id = pb.id
        WHERE pb.tenant_id = p_tenant_id
        GROUP BY pb.id, pb.name, pb.display_name, pb.premium_tier
        HAVING COUNT(a.id) > 0 OR EXISTS (
          SELECT 1 FROM stripe_tier_config stc
          WHERE stc.tenant_id = p_tenant_id AND stc.badge_id = pb.id
        )
      ) t
    ), '[]'::jsonb),
    'signup', jsonb_build_object(
      'complete', COUNT(*) FILTER (WHERE NOT no_username),
      'no_username', COUNT(*) FILTER (WHERE no_username)
    ),
    'no_username_by_time', jsonb_build_object(
      'under_1_week', COUNT(*) FILTER (
        WHERE no_username AND joined_at > now() - interval '7 days'
      ),
      'weeks_1_to_4', COUNT(*) FILTER (
        WHERE no_username
          AND joined_at <= now() - interval '7 days'
          AND joined_at > now() - interval '28 days'
      ),
      'months_1_to_3', COUNT(*) FILTER (
        WHERE no_username
          AND joined_at <= now() - interval '28 days'
          AND joined_at > now() - interval '3 months'
      ),
      'over_3_months', COUNT(*) FILTER (
        WHERE no_username AND joined_at <= now() - interval '3 months'
      )
    ),
    'messages', jsonb_build_object(
      'sent', COUNT(*) FILTER (WHERE id IN (SELECT sender_id FROM recent_messages)),
      'received', COUNT(*) FILTER (WHERE id IN (SELECT receiver_id FROM recent_messages))
    )
  )
  FROM accounts;
$$;

CREATE OR REPLACE FUNCTION "public"."get_audience_core_details"("p_tenant_id" "text")
    RETURNS jsonb
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  WITH accounts AS MATERIALIZED (
    SELECT
      p.id,
      p.username,
      p.display_name,
      p.last_active,
      ARRAY(
        SELECT role
        FROM unnest(ARRAY['admin', 'editor', 'moderator', 'beta-tester']) AS role
        WHERE role = ANY (p.roles)
      ) AS roles
    FROM get_audience_segments(p_tenant_id) s
    JOIN profiles p ON p.id = s.profile_id
    WHERE s.segment = 'core'
  )
  SELECT jsonb_build_object(
    'segment', 'core',
    'by_role', jsonb_build_object(
      'admin', COUNT(*) FILTER (WHERE 'admin' = ANY (roles)),
      'editor', COUNT(*) FILTER (WHERE 'editor' = ANY (roles)),
      'moderator', COUNT(*) FILTER (WHERE 'moderator' = ANY (roles)),
      'beta_tester', COUNT(*) FILTER (WHERE 'beta-tester' = ANY (roles))
    ),
    'accounts', COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'profile_id', id,
          'username', username,
          'display_name', display_name,
          'roles', roles,
          'last_active', last_active
        )
        ORDER BY last_active NULLS FIRST, id
      ),
      '[]'::jsonb
    )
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
    ELSE jsonb_build_object('segment', p_segment)
  END;
$$;

REVOKE EXECUTE ON FUNCTION "public"."get_audience_active_details"("text") FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_audience_active_details"("text") TO "service_role";
REVOKE EXECUTE ON FUNCTION "public"."get_audience_members_details"("text") FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_audience_members_details"("text") TO "service_role";
REVOKE EXECUTE ON FUNCTION "public"."get_audience_core_details"("text") FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_audience_core_details"("text") TO "service_role";
