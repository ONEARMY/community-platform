BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SELECT plan(25);

CREATE FUNCTION pg_temp.record(
  p_id int, p_status email_status, p_at timestamptz, p_bounce text DEFAULT NULL, p_profile_id bigint DEFAULT NULL
) RETURNS void LANGUAGE sql AS $$
  SELECT record_email_event(
    'test-tenant', ('00000000-0000-0000-0000-' || lpad(p_id::text, 12, '0'))::uuid, 'news', p_profile_id,
    'news', 88, 'person@example.org', '2026-01-01 09:00+00', p_status, p_at,
    CASE WHEN p_status = 'opened' THEN 1 ELSE 0 END,
    CASE WHEN p_status = 'opened' THEN p_at END,
    p_bounce
  );
$$;

CREATE FUNCTION pg_temp.email(p_id int) RETURNS emails LANGUAGE sql AS $$
  SELECT * FROM emails WHERE resend_id = ('00000000-0000-0000-0000-' || lpad(p_id::text, 12, '0'))::uuid;
$$;

SELECT pg_temp.record(1, 'sent', '2026-01-01 09:00+00');
SELECT pg_temp.record(1, 'delivered', '2026-01-01 09:01+00');
SELECT pg_temp.record(1, 'opened', '2026-01-01 09:02+00');
SELECT is((pg_temp.email(1)).status, 'opened', 'moves forward to opened');
SELECT is((pg_temp.email(1)).status_at, '2026-01-01 09:02+00', 'takes status_at from the opened event');
SELECT is((SELECT count(*) FROM emails WHERE tenant_id = 'test-tenant'), 1::bigint, 'keeps one row per email');

SELECT pg_temp.record(2, 'opened', '2026-01-01 09:02+00');
SELECT pg_temp.record(2, 'delivered', '2026-01-01 09:01+00');
SELECT is((pg_temp.email(2)).status, 'opened', 'a late delivered leaves the status alone');
SELECT is((pg_temp.email(2)).status_at, '2026-01-01 09:02+00', 'a late delivered leaves status_at alone');
SELECT is((pg_temp.email(2)).open_count, 1, 'an open that arrives first is counted');

CREATE TEMP TABLE before_repeat AS SELECT * FROM emails WHERE tenant_id = 'test-tenant';
SELECT pg_temp.record(1, 'opened', '2026-01-01 09:02+00');
SELECT pg_temp.record(1, 'sent', '2026-01-01 09:00+00');
SELECT pg_temp.record(2, 'delivered', '2026-01-01 09:01+00');
SELECT results_eq(
  $$ SELECT * FROM emails WHERE tenant_id = 'test-tenant' ORDER BY id $$,
  $$ SELECT * FROM before_repeat ORDER BY id $$,
  'repeated events change nothing'
);

SELECT pg_temp.record(3, 'opened', '2026-01-01 10:00+00');
SELECT pg_temp.record(3, 'opened', '2026-01-01 11:00+00');
SELECT pg_temp.record(3, 'opened', '2026-01-01 12:00+00');
SELECT is((pg_temp.email(3)).open_count, 3, 'counts opens at different times');
SELECT is((pg_temp.email(3)).status_at, '2026-01-01 10:00+00', 'status_at stays at the first open');
SELECT is((pg_temp.email(3)).last_opened_at, '2026-01-01 12:00+00', 'last_opened_at moves to the latest open');

SELECT pg_temp.record(4, 'clicked', '2026-01-01 10:00+00');
SELECT pg_temp.record(4, 'opened', '2026-01-01 11:00+00');
SELECT is((pg_temp.email(4)).status, 'clicked', 'an open after a click keeps clicked');
SELECT is((pg_temp.email(4)).open_count, 1, 'an open after a click is counted');

SELECT pg_temp.record(5, 'delivered', '2026-01-01 10:00+00');
SELECT pg_temp.record(5, 'bounced', '2026-01-01 11:00+00', 'Permanent');
SELECT pg_temp.record(5, 'delivered', '2026-01-01 10:00+00');
SELECT is((pg_temp.email(5)).status, 'bounced', 'a bounce after delivery ends on bounced');
SELECT is((pg_temp.email(5)).bounce_type, 'Permanent', 'keeps the bounce type');

INSERT INTO profiles (id, tenant_id, username, display_name) VALUES (999999991, 'test-tenant', 'email_test', 'Email test');
INSERT INTO profiles (id, tenant_id, username, display_name) VALUES (999999992, 'other-tenant', 'email_test', 'Email test');
SELECT pg_temp.record(6, 'delivered', '2026-01-01 10:00+00', NULL, 999999991);
SELECT pg_temp.record(7, 'delivered', '2026-01-01 10:00+00', NULL, 999999990);
SELECT pg_temp.record(8, 'delivered', '2026-01-01 10:00+00', NULL, 999999992);
SELECT is((pg_temp.email(6)).profile_id, 999999991::bigint, 'links the recipient profile');
SELECT is((pg_temp.email(7)).profile_id, NULL, 'records an email whose profile no longer exists');
SELECT is((pg_temp.email(8)).profile_id, NULL, 'does not link a profile from another tenant');
DELETE FROM profiles WHERE id = 999999991;
SELECT is((pg_temp.email(6)).profile_id, NULL, 'keeps the row when the profile is deleted');

UPDATE emails SET sent_at = now() - interval '91 days' WHERE id = (pg_temp.email(1)).id;
UPDATE emails SET sent_at = now() - interval '89 days' WHERE id = (pg_temp.email(2)).id;
CREATE TEMP TABLE before_clear AS SELECT * FROM emails WHERE id = (pg_temp.email(1)).id;
SELECT clear_old_email_addresses();
SELECT is((pg_temp.email(1)).to_email, NULL, 'clears addresses after 90 days');
SELECT is((pg_temp.email(2)).to_email, 'person@example.org', 'keeps newer addresses');
SELECT is(
  (SELECT to_jsonb(e) - 'to_email' FROM emails e WHERE id = (pg_temp.email(1)).id),
  (SELECT to_jsonb(b) - 'to_email' FROM before_clear b),
  'leaves the rest of the row alone'
);

SELECT ok(NOT has_function_privilege('anon', 'record_email_event(text,uuid,text,bigint,text,bigint,text,timestamptz,email_status,timestamptz,integer,timestamptz,text)', 'EXECUTE'), 'anon cannot record events');
SELECT ok(NOT has_function_privilege('authenticated', 'record_email_event(text,uuid,text,bigint,text,bigint,text,timestamptz,email_status,timestamptz,integer,timestamptz,text)', 'EXECUTE'), 'authenticated cannot record events');

SET LOCAL ROLE anon;
SELECT throws_ok('SELECT * FROM public.emails', '42501', NULL, 'anon cannot read emails');
SET LOCAL ROLE authenticated;
SELECT throws_ok('SELECT * FROM public.emails', '42501', NULL, 'authenticated cannot read emails');
RESET ROLE;

SELECT * FROM finish();
ROLLBACK;
