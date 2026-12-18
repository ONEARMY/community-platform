alter table "public"."new_member_checklist" drop constraint "new_member_checklist_step_check";

  create table "public"."share_codes" (
    "id" bigint generated always as identity not null,
    "profile_id" bigint not null,
    "code" text not null,
    "created_at" timestamp with time zone not null default now(),
    "tenant_id" text not null
      );

alter table "public"."share_codes" enable row level security;

  create table "public"."share_events" (
    "id" bigint generated always as identity not null,
    "share_code_id" bigint not null,
    "event" text not null,
    "method" text,
    "created_at" timestamp with time zone not null default now(),
    "tenant_id" text not null
      );

alter table "public"."share_events" enable row level security;

alter table "public"."tenant_settings" add column "grow_photos" text[];

alter table "public"."tenant_settings" add column "share_message" text;

CREATE UNIQUE INDEX share_codes_code_tenant_id_key ON public.share_codes USING btree (code, tenant_id);

CREATE UNIQUE INDEX share_codes_pkey ON public.share_codes USING btree (id);

CREATE UNIQUE INDEX share_codes_profile_id_tenant_id_key ON public.share_codes USING btree (profile_id, tenant_id);

CREATE UNIQUE INDEX share_events_pkey ON public.share_events USING btree (id);

CREATE INDEX share_events_share_code_id_idx ON public.share_events USING btree (share_code_id);

alter table "public"."share_codes" add constraint "share_codes_pkey" PRIMARY KEY using index "share_codes_pkey";

alter table "public"."share_events" add constraint "share_events_pkey" PRIMARY KEY using index "share_events_pkey";

alter table "public"."share_codes" add constraint "share_codes_code_tenant_id_key" UNIQUE using index "share_codes_code_tenant_id_key";

alter table "public"."share_codes" add constraint "share_codes_profile_id_fkey" FOREIGN KEY (profile_id) REFERENCES public.profiles(id) ON DELETE CASCADE not valid;

alter table "public"."share_codes" validate constraint "share_codes_profile_id_fkey";

alter table "public"."share_codes" add constraint "share_codes_profile_id_tenant_id_key" UNIQUE using index "share_codes_profile_id_tenant_id_key";

alter table "public"."share_events" add constraint "check_share_event" CHECK ((((event = 'visit'::text) AND (method IS NULL)) OR ((event = 'shared'::text) AND (method = ANY (ARRAY['share_sheet'::text, 'copy_message'::text, 'copy_link'::text]))))) not valid;

alter table "public"."share_events" validate constraint "check_share_event";

alter table "public"."share_events" add constraint "share_events_share_code_id_fkey" FOREIGN KEY (share_code_id) REFERENCES public.share_codes(id) ON DELETE CASCADE not valid;

alter table "public"."share_events" validate constraint "share_events_share_code_id_fkey";

alter table "public"."tenant_settings" add constraint "check_grow_photos_count" CHECK (((grow_photos IS NULL) OR (cardinality(grow_photos) <= 6))) not valid;

alter table "public"."tenant_settings" validate constraint "check_grow_photos_count";

alter table "public"."new_member_checklist" add constraint "new_member_checklist_step_check" CHECK ((step = ANY (ARRAY['share_community'::text, 'download_app'::text, 'dismissed'::text]))) not valid;

alter table "public"."new_member_checklist" validate constraint "new_member_checklist_step_check";

CREATE OR REPLACE FUNCTION public.record_share_visit(p_code text)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  INSERT INTO share_events (share_code_id, event, tenant_id)
  SELECT id, 'visit', tenant_id
  FROM share_codes
  WHERE code = p_code
    AND tenant_id = ((current_setting('request.headers'::text, true))::json ->> 'x-tenant-id'::text);
$function$
;

grant select on table "public"."share_codes" to "anon";

grant delete on table "public"."share_codes" to "authenticated";

grant insert on table "public"."share_codes" to "authenticated";

grant references on table "public"."share_codes" to "authenticated";

grant select on table "public"."share_codes" to "authenticated";

grant trigger on table "public"."share_codes" to "authenticated";

grant truncate on table "public"."share_codes" to "authenticated";

grant update on table "public"."share_codes" to "authenticated";

grant delete on table "public"."share_codes" to "service_role";

grant insert on table "public"."share_codes" to "service_role";

grant references on table "public"."share_codes" to "service_role";

grant select on table "public"."share_codes" to "service_role";

grant trigger on table "public"."share_codes" to "service_role";

grant truncate on table "public"."share_codes" to "service_role";

grant update on table "public"."share_codes" to "service_role";

grant select on table "public"."share_events" to "anon";

grant delete on table "public"."share_events" to "authenticated";

grant insert on table "public"."share_events" to "authenticated";

grant references on table "public"."share_events" to "authenticated";

grant select on table "public"."share_events" to "authenticated";

grant trigger on table "public"."share_events" to "authenticated";

grant truncate on table "public"."share_events" to "authenticated";

grant update on table "public"."share_events" to "authenticated";

grant delete on table "public"."share_events" to "service_role";

grant insert on table "public"."share_events" to "service_role";

grant references on table "public"."share_events" to "service_role";

grant select on table "public"."share_events" to "service_role";

grant trigger on table "public"."share_events" to "service_role";

grant truncate on table "public"."share_events" to "service_role";

grant update on table "public"."share_events" to "service_role";

  create policy "tenant_isolation"
  on "public"."share_codes"
  as permissive
  for all
  to public
using ((tenant_id = ((current_setting('request.headers'::text, true))::json ->> 'x-tenant-id'::text)));

  create policy "tenant_isolation"
  on "public"."share_events"
  as permissive
  for all
  to public
using ((tenant_id = ((current_setting('request.headers'::text, true))::json ->> 'x-tenant-id'::text)));

revoke select on table "public"."share_codes" from "anon";

revoke select on table "public"."share_events" from "anon";
