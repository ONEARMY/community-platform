CREATE OR REPLACE FUNCTION "public"."set_profile_roles"("p_profile_id" bigint, "p_roles" "text"[])
    RETURNS void
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM profiles target
    INNER JOIN profiles caller ON caller.tenant_id = target.tenant_id
    WHERE target.id = p_profile_id
      AND caller.auth_id = auth.uid()
      AND 'admin' = ANY(caller.roles)
  ) THEN
    RAISE EXCEPTION 'Only admins can change roles' USING ERRCODE = '42501';
  END IF;

  UPDATE profiles SET roles = p_roles WHERE id = p_profile_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION "public"."set_profile_roles"(bigint, "text"[]) FROM PUBLIC, "anon";
GRANT EXECUTE ON FUNCTION "public"."set_profile_roles"(bigint, "text"[]) TO "authenticated";
