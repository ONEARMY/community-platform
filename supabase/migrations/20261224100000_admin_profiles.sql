-- One page of profiles for the admin Profiles page, joined with auth.users for the auth fields
-- (email, email confirmed, last sign in) that the API roles cannot read. Filters and the total
-- are computed in SQL so the page never loads every profile.
CREATE OR REPLACE FUNCTION "public"."get_admin_profiles"(
  "p_tenant_id" "text",
  "p_search" "text" DEFAULT NULL,
  "p_profile_type" bigint DEFAULT NULL,
  "p_role" "text" DEFAULT NULL,
  "p_limit" integer DEFAULT 20,
  "p_offset" integer DEFAULT 0
)
    RETURNS TABLE(
      "id" bigint,
      "created_at" timestamp with time zone,
      "display_name" "text",
      "username" "text",
      "country" "text",
      "about" "text",
      "roles" "text"[],
      "email" "text",
      "email_confirmed" boolean,
      "last_sign_in_at" timestamp with time zone,
      "profile_type_id" bigint,
      "profile_type_name" "text",
      "badges" "text"[],
      "total_count" bigint
    )
    LANGUAGE "sql"
    STABLE
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
  SELECT
    p.id,
    p.created_at,
    p.display_name,
    p.username,
    p.country,
    p.about,
    COALESCE(p.roles, ARRAY[]::text[]) AS roles,
    au.email::text,
    (au.email_confirmed_at IS NOT NULL) AS email_confirmed,
    au.last_sign_in_at,
    p.profile_type AS profile_type_id,
    pt.display_name AS profile_type_name,
    COALESCE((
      SELECT array_agg(pb.display_name ORDER BY pb.display_name)
      FROM profile_badges_relations pbr
      INNER JOIN profile_badges pb ON pb.id = pbr.profile_badge_id
      WHERE pbr.profile_id = p.id
    ), ARRAY[]::text[]) AS badges,
    COUNT(*) OVER () AS total_count
  FROM profiles p
  LEFT JOIN auth.users au ON au.id = p.auth_id
  LEFT JOIN profile_types pt ON pt.id = p.profile_type
  WHERE p.tenant_id = p_tenant_id
    AND (p_profile_type IS NULL OR p.profile_type = p_profile_type)
    AND (p_role IS NULL OR p_role = ANY(p.roles))
    AND (
      p_search IS NULL
      OR p.display_name ILIKE '%' || p_search || '%'
      OR p.username ILIKE '%' || p_search || '%'
      OR au.email ILIKE '%' || p_search || '%'
    )
  ORDER BY p.created_at DESC, p.id DESC
  LIMIT GREATEST(p_limit, 1)
  OFFSET GREATEST(p_offset, 0);
$$;

REVOKE EXECUTE ON FUNCTION "public"."get_admin_profiles"("text", "text", bigint, "text", integer, integer) FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_admin_profiles"("text", "text", bigint, "text", integer, integer) TO "service_role";
