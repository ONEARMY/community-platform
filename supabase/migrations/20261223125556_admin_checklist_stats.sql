CREATE OR REPLACE FUNCTION public.get_admin_checklist_stats(p_tenant_id text, p_since timestamp with time zone)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  WITH members AS (
    SELECT
      COALESCE(p.username <> '' AND p.about <> '' AND p.display_name <> '' AND p.photo ->> 'id' <> '', false) AS has_profile,
      EXISTS (SELECT 1 FROM new_member_checklist c WHERE c.profile_id = p.id AND c.step = 'share_community') AS has_shared,
      EXISTS (SELECT 1 FROM new_member_checklist c WHERE c.profile_id = p.id AND c.step = 'download_app') AS has_app,
      EXISTS (SELECT 1 FROM new_member_checklist c WHERE c.profile_id = p.id AND c.step = 'dismissed') AS has_dismissed
    FROM profiles p
    LEFT JOIN profile_types t ON t.id = p.profile_type
    WHERE p.tenant_id = p_tenant_id
      AND p.created_at >= p_since
      AND NOT COALESCE(t.is_space, false)
  )
  SELECT jsonb_build_object(
    'members', COUNT(*),
    'complete_profile', COUNT(*) FILTER (WHERE has_profile),
    'share_community', COUNT(*) FILTER (WHERE has_shared),
    'download_app', COUNT(*) FILTER (WHERE has_app),
    'finished', COUNT(*) FILTER (WHERE has_profile AND has_shared AND has_app),
    'dismissed', COUNT(*) FILTER (WHERE has_dismissed)
  )
  FROM members;
$function$
;

REVOKE EXECUTE ON FUNCTION "public"."get_admin_checklist_stats"("text", timestamp with time zone) FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."get_admin_checklist_stats"("text", timestamp with time zone) TO "service_role";
