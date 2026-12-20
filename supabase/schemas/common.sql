ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" REVOKE ALL ON SEQUENCES FROM "anon";

CREATE TYPE "public"."content_types" AS ENUM (
    'questions',
    'projects',
    'research',
    'news',
    'comments'
);

CREATE TYPE "public"."content_reach" AS ENUM ('all', 'important', 'none');
ALTER TYPE "public"."content_reach" OWNER TO "postgres";

CREATE OR REPLACE FUNCTION "public"."get_user_email_by_id"("id" "uuid") RETURNS TABLE("email" character varying)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $_$
BEGIN
  RETURN QUERY SELECT au.email FROM auth.users au WHERE au.id = $1;
END;
$_$;

CREATE OR REPLACE FUNCTION "public"."get_user_email_by_profile_id"("id" bigint) RETURNS TABLE("email" character varying)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $_$
BEGIN
  RETURN QUERY SELECT au.email FROM auth.users au inner join public.profiles p on au.id = p.auth_id WHERE p.id = $1;
END;
$_$;

CREATE OR REPLACE FUNCTION "public"."get_user_email_by_username"("username" "text") RETURNS TABLE("email" character varying)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $_$
BEGIN
  RETURN QUERY SELECT au.email FROM auth.users au WHERE au.raw_user_meta_data->>'username' = $1;
END;
$_$;

CREATE OR REPLACE FUNCTION "public"."get_user_id_by_email"("email" "text") RETURNS TABLE("id" "uuid")
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $_$BEGIN
  -- is_sso_user = false matches auth.users' partial index on email, avoiding a full table scan
  RETURN QUERY SELECT au.id FROM auth.users au WHERE au.email = lower($1) AND au.is_sso_user = false;
END;$_$;

CREATE OR REPLACE FUNCTION public.get_storage_object_path(
  object_id uuid,
  bucket_name text
)
RETURNS TABLE (
  id uuid,
  name text,
  path_tokens text[],
  bucket_id text
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    so.id,
    so.name,
    so.path_tokens,
    so.bucket_id
  FROM storage.objects so
  WHERE so.id = object_id
    AND so.bucket_id = bucket_name;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_storage_object_path(uuid, text) TO authenticated;

REVOKE EXECUTE ON FUNCTION "public"."get_user_email_by_id"("uuid") FROM PUBLIC, "anon";
REVOKE EXECUTE ON FUNCTION "public"."get_user_email_by_profile_id"(bigint) FROM PUBLIC, "anon";
REVOKE EXECUTE ON FUNCTION "public"."get_user_email_by_username"("text") FROM PUBLIC, "anon";
