CREATE OR REPLACE FUNCTION public.complete_share_step()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  INSERT INTO new_member_checklist (profile_id, step, tenant_id)
  VALUES (NEW.profile_id, 'share_community', NEW.tenant_id)
  ON CONFLICT (profile_id, step) DO NOTHING;
  RETURN NULL;
END;
$function$
;

REVOKE EXECUTE ON FUNCTION "public"."complete_share_step"() FROM PUBLIC, "anon", "authenticated";

CREATE OR REPLACE TRIGGER complete_share_step AFTER INSERT ON public.share_events FOR EACH ROW EXECUTE FUNCTION public.complete_share_step();

INSERT INTO "public"."new_member_checklist" ("profile_id", "step", "tenant_id")
SELECT DISTINCT "profile_id", 'share_community', "tenant_id"
FROM "public"."share_events"
ON CONFLICT ("profile_id", "step") DO NOTHING;
