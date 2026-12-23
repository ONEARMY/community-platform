CREATE OR REPLACE FUNCTION "public"."get_audience_segments"("p_tenant_id" "text")
    RETURNS TABLE("profile_id" bigint, "segment" "text")
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  WITH "flags" AS (
    SELECT
      EXISTS (
        SELECT 1 FROM "public"."stripe_tier_config" AS "stc"
        WHERE "stc"."tenant_id" = "p_tenant_id"
      ) AS "has_members",
      (
        SELECT COUNT(*) > 1 FROM "public"."profile_types" AS "pt"
        WHERE "pt"."tenant_id" = "p_tenant_id"
      ) AS "has_profile_types"
  )
  SELECT
    "p"."id" AS "profile_id",
    CASE
      WHEN "p"."roles" && ARRAY['admin', 'beta-tester', 'editor', 'moderator'] THEN 'core'
      WHEN "flags"."has_members" AND (
        EXISTS (
          SELECT 1
          FROM "public"."profile_badges_relations" AS "pbr"
          JOIN "public"."profile_badges" AS "pb"
            ON "pb"."id" = "pbr"."profile_badge_id"
            AND "pb"."tenant_id" = "p_tenant_id"
            AND "pb"."name" = 'pro'
          WHERE "pbr"."profile_id" = "p"."id"
            AND "pbr"."tenant_id" = "p_tenant_id"
        )
        OR EXISTS (
          SELECT 1 FROM "public"."stripe_subscriptions" AS "ss"
          WHERE "ss"."tenant_id" = "p_tenant_id"
            AND "ss"."auth_id" = "p"."auth_id"
            AND (
              "ss"."status" = 'paused'
              OR (
                "ss"."status" = 'active'
                AND ("ss"."cancel_at" IS NULL OR "ss"."cancel_at" > now())
              )
            )
        )
      ) THEN 'members'
      WHEN "p"."last_active" >= now() - interval '90 days'
        OR (
          "flags"."has_profile_types"
          AND EXISTS (
            SELECT 1 FROM "public"."profile_types" AS "pt"
            WHERE "pt"."id" = "p"."profile_type"
              AND "pt"."tenant_id" = "p_tenant_id"
              AND "pt"."name" <> 'member'
          )
        ) THEN 'active'
      ELSE 'casual'
    END AS "segment"
  FROM "public"."profiles" AS "p", "flags"
  WHERE "p"."tenant_id" = "p_tenant_id";
$$;

CREATE OR REPLACE FUNCTION "public"."get_audience_summary"("p_tenant_id" "text")
    RETURNS jsonb
    LANGUAGE "sql" STABLE SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  WITH "flags" AS (
    SELECT
      EXISTS (
        SELECT 1 FROM "public"."stripe_tier_config" AS "stc"
        WHERE "stc"."tenant_id" = "p_tenant_id"
      ) AS "has_members",
      (
        SELECT COUNT(*) > 1 FROM "public"."profile_types" AS "pt"
        WHERE "pt"."tenant_id" = "p_tenant_id"
      ) AS "has_profile_types",
      NOT COALESCE(
        (SELECT "ts"."no_messaging" FROM "public"."tenant_settings" AS "ts"
         WHERE "ts"."tenant_id" = "p_tenant_id" LIMIT 1),
        false
      ) AS "has_messaging"
  ), "counts" AS (
    SELECT "gs"."segment", COUNT(*)::integer AS "segment_count"
    FROM "public"."get_audience_segments"("p_tenant_id") AS "gs"
    GROUP BY "gs"."segment"
  ), "ordered" AS (
    SELECT "s"."segment", COALESCE("c"."segment_count", 0) AS "segment_count", "s"."ord"
    FROM (VALUES ('core', 1), ('members', 2), ('active', 3), ('casual', 4)) AS "s"("segment", "ord")
    CROSS JOIN "flags"
    LEFT JOIN "counts" AS "c" ON "c"."segment" = "s"."segment"
    WHERE "s"."segment" <> 'members' OR "flags"."has_members"
  )
  SELECT jsonb_build_object(
    'total', (SELECT COUNT(*)::integer FROM "public"."profiles" WHERE "tenant_id" = "p_tenant_id"),
    'segments', COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object('segment', "segment", 'count', "segment_count")
          ORDER BY "ord"
        )
        FROM "ordered"
      ),
      '[]'::jsonb
    ),
    'has_members', (SELECT "has_members" FROM "flags"),
    'has_profile_types', (SELECT "has_profile_types" FROM "flags"),
    'has_messaging', (SELECT "has_messaging" FROM "flags")
  );
$$;
