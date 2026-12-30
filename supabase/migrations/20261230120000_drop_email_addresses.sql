SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'clear-old-email-addresses';

DROP FUNCTION IF EXISTS "public"."clear_old_email_addresses"();
DROP FUNCTION IF EXISTS "public"."record_email_event"("text", "uuid", "text", bigint, "text", bigint, "text", timestamp with time zone, "public"."email_status", timestamp with time zone, integer, timestamp with time zone, "text");
DROP INDEX IF EXISTS "public"."emails_source_idx";
ALTER TABLE "public"."emails" DROP COLUMN IF EXISTS "to_email";

CREATE OR REPLACE FUNCTION "public"."record_email_event"(
    "p_tenant_id" "text",
    "p_resend_id" "uuid",
    "p_category" "text",
    "p_profile_id" bigint,
    "p_source_type" "text",
    "p_source_id" bigint,
    "p_sent_at" timestamp with time zone,
    "p_status" "public"."email_status",
    "p_status_at" timestamp with time zone,
    "p_open_count" integer,
    "p_last_opened_at" timestamp with time zone,
    "p_bounce_type" "text"
)
    RETURNS void
    LANGUAGE "sql" SECURITY DEFINER SET search_path = public, pg_temp
    AS $$
  INSERT INTO emails (
    tenant_id, resend_id, category, profile_id, source_type, source_id,
    sent_at, status, status_at, open_count, last_opened_at, bounce_type
  )
  VALUES (
    p_tenant_id,
    p_resend_id,
    p_category,
    (SELECT id FROM profiles WHERE id = p_profile_id AND tenant_id = p_tenant_id),
    p_source_type,
    p_source_id,
    p_sent_at,
    p_status,
    p_status_at,
    p_open_count,
    p_last_opened_at,
    p_bounce_type
  )
  ON CONFLICT (resend_id) DO UPDATE SET
    status = GREATEST(emails.status, EXCLUDED.status),
    status_at = CASE
      WHEN EXCLUDED.status > emails.status THEN EXCLUDED.status_at
      ELSE emails.status_at
    END,
    open_count = emails.open_count + CASE
      WHEN EXCLUDED.last_opened_at > COALESCE(emails.last_opened_at, '-infinity') THEN 1
      ELSE 0
    END,
    last_opened_at = GREATEST(emails.last_opened_at, EXCLUDED.last_opened_at),
    bounce_type = COALESCE(emails.bounce_type, EXCLUDED.bounce_type);
$$;

REVOKE EXECUTE ON FUNCTION "public"."record_email_event"("text", "uuid", "text", bigint, "text", bigint, timestamp with time zone, "public"."email_status", timestamp with time zone, integer, timestamp with time zone, "text") FROM PUBLIC, "anon", "authenticated";
GRANT EXECUTE ON FUNCTION "public"."record_email_event"("text", "uuid", "text", bigint, "text", bigint, timestamp with time zone, "public"."email_status", timestamp with time zone, integer, timestamp with time zone, "text") TO "service_role";
