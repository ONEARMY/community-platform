CREATE TABLE IF NOT EXISTS "public"."share_events" (
    "id" bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "profile_id" bigint NOT NULL REFERENCES "public"."profiles"("id") ON UPDATE CASCADE ON DELETE CASCADE,
    "event" text NOT NULL,
    "method" text,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    "tenant_id" text NOT NULL,
    CONSTRAINT "check_share_event" CHECK (
        ("event" = 'visit' AND "method" IS NULL)
        OR ("event" = 'shared' AND "method" IN ('share_sheet', 'copy_message', 'copy_link'))
    )
);

CREATE INDEX "share_events_profile_id_idx" ON "public"."share_events" ("profile_id");

ALTER TABLE "public"."share_events" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tenant_isolation" ON "public"."share_events"
AS PERMISSIVE FOR ALL TO public
USING ((tenant_id = ((current_setting('request.headers'::text, true))::json ->> 'x-tenant-id'::text)));

REVOKE ALL ON TABLE "public"."share_events" FROM "anon";
GRANT INSERT, SELECT ON TABLE "public"."share_events" TO "authenticated";
GRANT ALL ON TABLE "public"."share_events" TO "service_role";

CREATE OR REPLACE FUNCTION "public"."record_share_visit"("p_code" "text")
    RETURNS void
    LANGUAGE "sql"
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
  INSERT INTO share_events (profile_id, event, tenant_id)
  SELECT profile_id, 'visit', tenant_id
  FROM ambassador_codes
  WHERE code = upper(p_code)
    AND tenant_id = ((current_setting('request.headers'::text, true))::json ->> 'x-tenant-id'::text);
$$;

REVOKE EXECUTE ON FUNCTION "public"."record_share_visit"("text") FROM PUBLIC;
GRANT EXECUTE ON FUNCTION "public"."record_share_visit"("text") TO "anon", "authenticated", "service_role";

CREATE OR REPLACE FUNCTION "public"."get_admin_share_stats"(
  "p_tenant_id" "text"
)
    RETURNS jsonb
    LANGUAGE "sql"
    STABLE
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
  SELECT jsonb_build_object(
    'shares', (SELECT COUNT(*) FROM share_events WHERE tenant_id = p_tenant_id AND event = 'shared'),
    'visits', (SELECT COUNT(*) FROM share_events WHERE tenant_id = p_tenant_id AND event = 'visit'),
    'sharers', (SELECT COUNT(DISTINCT profile_id) FROM share_events WHERE tenant_id = p_tenant_id AND event = 'shared'),
    'weekly', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('week_start', w.week_start, 'shares', COALESCE(c.shares, 0), 'visits', COALESCE(c.visits, 0)) ORDER BY w.week_start)
      FROM (
        SELECT generate_series(
          date_trunc('week', now() AT TIME ZONE 'utc') - interval '11 weeks',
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
        LIMIT 10
      ) t
    ), '[]'::jsonb)
  );
$$;

REVOKE EXECUTE ON FUNCTION "public"."get_admin_share_stats"("text") FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_admin_share_stats"("text") TO "service_role";

CREATE OR REPLACE FUNCTION "public"."complete_share_step"()
    RETURNS trigger
    LANGUAGE "plpgsql"
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
BEGIN
  INSERT INTO new_member_checklist (profile_id, step, tenant_id)
  VALUES (NEW.profile_id, 'share_community', NEW.tenant_id)
  ON CONFLICT (profile_id, step) DO NOTHING;
  RETURN NULL;
END;
$$;

REVOKE EXECUTE ON FUNCTION "public"."complete_share_step"() FROM PUBLIC, "anon", "authenticated";

CREATE OR REPLACE TRIGGER "complete_share_step"
AFTER INSERT ON "public"."share_events"
FOR EACH ROW EXECUTE FUNCTION "public"."complete_share_step"();

CREATE OR REPLACE FUNCTION "public"."get_admin_ambassador_stats"(
  "p_tenant_id" "text",
  "p_limit" integer DEFAULT 25,
  "p_offset" integer DEFAULT 0
)
    RETURNS jsonb
    LANGUAGE "sql"
    STABLE
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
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
$$;

REVOKE EXECUTE ON FUNCTION "public"."get_admin_ambassador_stats"("text", integer, integer) FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_admin_ambassador_stats"("text", integer, integer) TO "service_role";
