CREATE EXTENSION IF NOT EXISTS pgtap;

SELECT plan(22);

DELETE FROM public.profile_badges_relations WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.stripe_subscriptions WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.profiles WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.stripe_tier_config WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.profile_badges WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.profile_types WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.tenant_settings WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM auth.users WHERE id IN ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000104', '00000000-0000-4000-8000-000000000105', '00000000-0000-4000-8000-000000000106', '00000000-0000-4000-8000-000000000107', '00000000-0000-4000-8000-000000000108', '00000000-0000-4000-8000-000000000109', '00000000-0000-4000-8000-000000000110', '00000000-0000-4000-8000-000000000111', '00000000-0000-4000-8000-000000000112', '00000000-0000-4000-8000-000000000113', '00000000-0000-4000-8000-000000000114', '00000000-0000-4000-8000-000000000115', '00000000-0000-4000-8000-000000000116', '00000000-0000-4000-8000-000000000117', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000205', '00000000-0000-4000-8000-000000000213', '00000000-0000-4000-8000-000000000214', '00000000-0000-4000-8000-000000000215', '00000000-0000-4000-8000-000000000219', '00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000312', '00000000-0000-4000-8000-000000000313', '00000000-0000-4000-8000-000000000316', '00000000-0000-4000-8000-000000000320', '00000000-0000-4000-8000-000000000401', '00000000-0000-4000-8000-000000000402', '00000000-0000-4000-8000-000000000403', '00000000-0000-4000-8000-000000000404');

INSERT INTO auth.users (id) VALUES
  ('00000000-0000-4000-8000-000000000101'),
  ('00000000-0000-4000-8000-000000000102'),
  ('00000000-0000-4000-8000-000000000103'),
  ('00000000-0000-4000-8000-000000000104'),
  ('00000000-0000-4000-8000-000000000105'),
  ('00000000-0000-4000-8000-000000000106'),
  ('00000000-0000-4000-8000-000000000107'),
  ('00000000-0000-4000-8000-000000000108'),
  ('00000000-0000-4000-8000-000000000109'),
  ('00000000-0000-4000-8000-000000000110'),
  ('00000000-0000-4000-8000-000000000111'),
  ('00000000-0000-4000-8000-000000000112'),
  ('00000000-0000-4000-8000-000000000113'),
  ('00000000-0000-4000-8000-000000000114'),
  ('00000000-0000-4000-8000-000000000115'),
  ('00000000-0000-4000-8000-000000000116'),
  ('00000000-0000-4000-8000-000000000117'),
  ('00000000-0000-4000-8000-000000000201'),
  ('00000000-0000-4000-8000-000000000205'),
  ('00000000-0000-4000-8000-000000000213'),
  ('00000000-0000-4000-8000-000000000214'),
  ('00000000-0000-4000-8000-000000000215'),
  ('00000000-0000-4000-8000-000000000219'),
  ('00000000-0000-4000-8000-000000000301'),
  ('00000000-0000-4000-8000-000000000312'),
  ('00000000-0000-4000-8000-000000000313'),
  ('00000000-0000-4000-8000-000000000316'),
  ('00000000-0000-4000-8000-000000000320'),
  ('00000000-0000-4000-8000-000000000401'),
  ('00000000-0000-4000-8000-000000000402'),
  ('00000000-0000-4000-8000-000000000403'),
  ('00000000-0000-4000-8000-000000000404');

INSERT INTO public.profile_types (name, display_name, "order", image_url, small_image_url, description, map_pin_name, is_space, tenant_id) VALUES
  ('member', 'Member', 1, '', '', '', '', false, 'test-audience-full'),
  ('workspace', 'Workspace', 2, '', '', '', '', true, 'test-audience-full'),
  ('member', 'Member', 1, '', '', '', '', false, 'test-audience-single'),
  ('member', 'Member', 1, '', '', '', '', false, 'test-audience-notiers'),
  ('workspace', 'Workspace', 2, '', '', '', '', true, 'test-audience-notiers'),
  ('member', 'Member', 1, '', '', '', '', false, 'test-audience-edge'),
  ('workspace', 'Workspace', 2, '', '', '', '', true, 'test-audience-edge'),
  ('member', 'Member', 1, '', '', '', '', false, 'test-audience-other');

INSERT INTO public.profile_badges (name, display_name, image_url, tenant_id) VALUES
  ('pro', 'PRO', '', 'test-audience-full'),
  ('member', 'Member', '', 'test-audience-single'),
  ('member', 'Member', '', 'test-audience-edge');

INSERT INTO public.stripe_tier_config (badge_id, description, color, tenant_id)
SELECT id, '', '', 'test-audience-full' FROM public.profile_badges
WHERE name = 'pro' AND tenant_id = 'test-audience-full';

INSERT INTO public.stripe_tier_config (badge_id, description, color, tenant_id)
SELECT id, '', '', 'test-audience-single' FROM public.profile_badges
WHERE name = 'member' AND tenant_id = 'test-audience-single';

INSERT INTO public.stripe_tier_config (badge_id, description, color, tenant_id)
SELECT id, '', '', 'test-audience-edge' FROM public.profile_badges
WHERE name = 'member' AND tenant_id = 'test-audience-edge';

INSERT INTO public.tenant_settings (site_name, site_url, tenant_id, no_messaging) VALUES
  ('Test', '', 'test-audience-full', false),
  ('Test', '', 'test-audience-single', false),
  ('Test', '', 'test-audience-notiers', false),
  ('Test', '', 'test-audience-edge', false);

INSERT INTO public.profiles (display_name, tenant_id, username, roles, auth_id, profile_type, last_active, last_visited) VALUES
  ('AUD F01', 'test-audience-full', 'aud-f01', ARRAY['admin']::text[], '00000000-0000-4000-8000-000000000101', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now(), now()),
  ('AUD F02', 'test-audience-full', 'aud-f02', ARRAY['moderator']::text[], '00000000-0000-4000-8000-000000000102', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), NULL, NULL),
  ('AUD F03', 'test-audience-full', 'aud-f03', ARRAY['beta-tester']::text[], '00000000-0000-4000-8000-000000000103', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now() - interval '200 days', now() - interval '200 days'),
  ('AUD F04', 'test-audience-full', 'aud-f04', ARRAY['research_creator']::text[], '00000000-0000-4000-8000-000000000104', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now(), now()),
  ('AUD F05', 'test-audience-full', 'aud-f05', NULL, '00000000-0000-4000-8000-000000000105', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now() - interval '10 days', now()),
  ('AUD F06', 'test-audience-full', 'aud-f06', NULL, '00000000-0000-4000-8000-000000000106', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now() - interval '300 days', now() - interval '300 days'),
  ('AUD F07', 'test-audience-full', 'aud-f07', NULL, '00000000-0000-4000-8000-000000000107', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now() - interval '5 days', now() - interval '5 days'),
  ('AUD F08', 'test-audience-full', 'aud-f08', NULL, '00000000-0000-4000-8000-000000000108', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now() - interval '40 days', now() - interval '40 days'),
  ('AUD F09', 'test-audience-full', 'aud-f09', NULL, '00000000-0000-4000-8000-000000000109', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now() - interval '30 days', now() - interval '30 days'),
  ('AUD F10', 'test-audience-full', 'aud-f10', NULL, '00000000-0000-4000-8000-000000000110', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'workspace'), now() - interval '400 days', now() - interval '400 days'),
  ('AUD F11', 'test-audience-full', NULL, NULL, '00000000-0000-4000-8000-000000000111', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), NULL, NULL),
  ('AUD F12', 'test-audience-full', 'aud-f12', NULL, '00000000-0000-4000-8000-000000000112', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'workspace'), now() - interval '400 days', now() - interval '400 days'),
  ('AUD F13', 'test-audience-full', 'aud-f13', NULL, '00000000-0000-4000-8000-000000000113', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now() - interval '89 days', now() - interval '89 days'),
  ('AUD F14', 'test-audience-full', 'aud-f14', NULL, '00000000-0000-4000-8000-000000000114', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now() - interval '91 days', now() - interval '91 days'),
  ('AUD F15', 'test-audience-full', 'aud-f15', NULL, '00000000-0000-4000-8000-000000000115', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), now() - interval '200 days', now() - interval '3 days'),
  ('AUD F16', 'test-audience-full', 'aud-f16', NULL, '00000000-0000-4000-8000-000000000116', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-full' AND name = 'member'), NULL, NULL),
  ('AUD F17', 'test-audience-full', 'aud-f17', NULL, '00000000-0000-4000-8000-000000000117', NULL, NULL, NULL),
  ('AUD F18', 'test-audience-other', 'aud-f18', NULL, '00000000-0000-4000-8000-000000000105', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-other' AND name = 'member'), now(), now()),
  ('AUD S01', 'test-audience-single', 'aud-s01', ARRAY['admin']::text[], '00000000-0000-4000-8000-000000000201', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-single' AND name = 'member'), now(), now()),
  ('AUD S05', 'test-audience-single', 'aud-s05', NULL, '00000000-0000-4000-8000-000000000205', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-single' AND name = 'member'), now() - interval '10 days', now()),
  ('AUD S13', 'test-audience-single', 'aud-s13', NULL, '00000000-0000-4000-8000-000000000213', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-single' AND name = 'member'), now() - interval '89 days', now() - interval '89 days'),
  ('AUD S14', 'test-audience-single', 'aud-s14', NULL, '00000000-0000-4000-8000-000000000214', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-single' AND name = 'member'), now() - interval '91 days', now() - interval '91 days'),
  ('AUD S15', 'test-audience-single', 'aud-s15', NULL, '00000000-0000-4000-8000-000000000215', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-single' AND name = 'member'), now() - interval '200 days', now() - interval '3 days'),
  ('AUD S19', 'test-audience-single', 'aud-s19', NULL, '00000000-0000-4000-8000-000000000219', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-single' AND name = 'member'), now() - interval '400 days', now() - interval '400 days'),
  ('AUD N01', 'test-audience-notiers', 'aud-n01', ARRAY['admin']::text[], '00000000-0000-4000-8000-000000000301', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-notiers' AND name = 'member'), now(), now()),
  ('AUD N12', 'test-audience-notiers', 'aud-n12', NULL, '00000000-0000-4000-8000-000000000312', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-notiers' AND name = 'workspace'), now() - interval '400 days', now() - interval '400 days'),
  ('AUD N13', 'test-audience-notiers', 'aud-n13', NULL, '00000000-0000-4000-8000-000000000313', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-notiers' AND name = 'member'), now() - interval '89 days', now() - interval '89 days'),
  ('AUD N16', 'test-audience-notiers', 'aud-n16', NULL, '00000000-0000-4000-8000-000000000316', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-notiers' AND name = 'member'), NULL, NULL),
  ('AUD N20', 'test-audience-notiers', 'aud-n20', NULL, '00000000-0000-4000-8000-000000000320', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-notiers' AND name = 'member'), now() - interval '200 days', now() - interval '200 days'),
  ('AUD E01', 'test-audience-edge', 'aud-e01', ARRAY['admin']::text[], '00000000-0000-4000-8000-000000000401', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-edge' AND name = 'member'), now() - interval '300 days', now() - interval '300 days'),
  ('AUD E02', 'test-audience-edge', 'aud-e02', NULL, '00000000-0000-4000-8000-000000000402', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-edge' AND name = 'member'), now() - interval '10 days', now() - interval '10 days'),
  ('AUD E04', 'test-audience-edge', 'aud-e04', NULL, '00000000-0000-4000-8000-000000000404', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-edge' AND name = 'member'), now() - interval '91 days', now() - interval '91 days');

INSERT INTO public.stripe_subscriptions (auth_id, stripe_customer_id, stripe_subscription_id, status, pause_scheduled_at, cancel_at, tenant_id) VALUES
  ('00000000-0000-4000-8000-000000000101', 'cus-aud-101', 'sub-aud-full-01', 'active', NULL, NULL, 'test-audience-full'),
  ('00000000-0000-4000-8000-000000000105', 'cus-aud-105', 'sub-aud-full-05', 'active', NULL, NULL, 'test-audience-full'),
  ('00000000-0000-4000-8000-000000000106', 'cus-aud-106', 'sub-aud-full-06', 'paused', NULL, NULL, 'test-audience-full'),
  ('00000000-0000-4000-8000-000000000107', 'cus-aud-107', 'sub-aud-full-07', 'active', now() + interval '30 days', NULL, 'test-audience-full'),
  ('00000000-0000-4000-8000-000000000108', 'cus-aud-108', 'sub-aud-full-08', 'active', NULL, now() + interval '10 days', 'test-audience-full'),
  ('00000000-0000-4000-8000-000000000109', 'cus-aud-109', 'sub-aud-full-09', 'canceled', NULL, now() - interval '7 days', 'test-audience-full'),
  ('00000000-0000-4000-8000-000000000111', 'cus-aud-111', 'sub-aud-full-11', 'active', NULL, NULL, 'test-audience-full'),
  ('00000000-0000-4000-8000-000000000201', 'cus-aud-201', 'sub-aud-single-01', 'active', NULL, NULL, 'test-audience-single'),
  ('00000000-0000-4000-8000-000000000205', 'cus-aud-205', 'sub-aud-single-05', 'active', NULL, NULL, 'test-audience-single'),
  ('00000000-0000-4000-8000-000000000301', 'cus-aud-301', 'sub-aud-notiers-01', 'active', NULL, NULL, 'test-audience-notiers'),
  ('00000000-0000-4000-8000-000000000320', 'cus-aud-320', 'sub-aud-notiers-20', 'active', NULL, NULL, 'test-audience-notiers'),
  ('00000000-0000-4000-8000-000000000401', 'cus-aud-401', 'sub-aud-edge-01', 'paused', NULL, NULL, 'test-audience-edge'),
  ('00000000-0000-4000-8000-000000000402', 'cus-aud-402', 'sub-aud-edge-02', 'canceled', NULL, now() + interval '10 days', 'test-audience-edge');

INSERT INTO public.profile_badges_relations (profile_id, profile_badge_id, tenant_id)
SELECT p.id, b.id, 'test-audience-full'
FROM public.profiles AS p, public.profile_badges AS b
WHERE p.display_name = 'AUD F10'
  AND p.tenant_id = 'test-audience-full'
  AND b.name = 'pro'
  AND b.tenant_id = 'test-audience-full';

SELECT results_eq(
  $$SELECT p.display_name || ':' || gs.segment FROM public.get_audience_segments('test-audience-full') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-full' ORDER BY p.display_name$$,
  $$SELECT x FROM (VALUES ('AUD F01:core'), ('AUD F02:core'), ('AUD F03:core'), ('AUD F04:active'), ('AUD F05:members'), ('AUD F06:members'), ('AUD F07:members'), ('AUD F08:members'), ('AUD F09:active'), ('AUD F10:members'), ('AUD F11:members'), ('AUD F12:active'), ('AUD F13:active'), ('AUD F14:casual'), ('AUD F15:casual'), ('AUD F16:casual'), ('AUD F17:casual')) AS v(x) ORDER BY x$$,
  'everything-on profiles land in expected segments'
);

SELECT results_eq(
  $$SELECT p.display_name || ':' || gs.segment FROM public.get_audience_segments('test-audience-single') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-single' ORDER BY p.display_name$$,
  $$SELECT x FROM (VALUES ('AUD S01:core'), ('AUD S05:members'), ('AUD S13:active'), ('AUD S14:casual'), ('AUD S15:casual'), ('AUD S19:casual')) AS v(x) ORDER BY x$$,
  'single profile type profiles land in expected segments'
);

SELECT results_eq(
  $$SELECT p.display_name || ':' || gs.segment FROM public.get_audience_segments('test-audience-notiers') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-notiers' ORDER BY p.display_name$$,
  $$SELECT x FROM (VALUES ('AUD N01:core'), ('AUD N12:active'), ('AUD N13:active'), ('AUD N16:casual'), ('AUD N20:casual')) AS v(x) ORDER BY x$$,
  'no tiers profiles land in expected segments'
);

SELECT results_eq(
  $$SELECT p.display_name || ':' || gs.segment FROM public.get_audience_segments('test-audience-other') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-other' ORDER BY p.display_name$$,
  $$SELECT x FROM (VALUES ('AUD F18:active')) AS v(x) ORDER BY x$$,
  'other tenant returns only its own profile'
);

SELECT is(
  public.get_audience_summary('test-audience-full'),
  '{"total":17,"segments":[{"segment":"core","count":3},{"segment":"members","count":6},{"segment":"active","count":4},{"segment":"casual","count":4}],"has_members":true,"has_profile_types":true,"has_messaging":true}'::jsonb,
  'everything-on summary'
);

SELECT is(
  public.get_audience_summary('test-audience-single'),
  '{"total":6,"segments":[{"segment":"core","count":1},{"segment":"members","count":1},{"segment":"active","count":1},{"segment":"casual","count":3}],"has_members":true,"has_profile_types":false,"has_messaging":true}'::jsonb,
  'single profile type summary'
);

SELECT is(
  public.get_audience_summary('test-audience-notiers'),
  '{"total":5,"segments":[{"segment":"core","count":1},{"segment":"active","count":2},{"segment":"casual","count":2}],"has_members":false,"has_profile_types":true,"has_messaging":true}'::jsonb,
  'no tiers summary'
);

SELECT ok(
  (SELECT COALESCE(SUM((e->>'count')::int), 0) FROM jsonb_array_elements(public.get_audience_summary('test-audience-full')->'segments') AS e)
  = (public.get_audience_summary('test-audience-full')->>'total')::int,
  'everything-on counts add up to total'
);

SELECT ok(
  (SELECT COALESCE(SUM((e->>'count')::int), 0) FROM jsonb_array_elements(public.get_audience_summary('test-audience-single')->'segments') AS e)
  = (public.get_audience_summary('test-audience-single')->>'total')::int,
  'single profile type counts add up to total'
);

SELECT ok(
  (SELECT COALESCE(SUM((e->>'count')::int), 0) FROM jsonb_array_elements(public.get_audience_summary('test-audience-notiers')->'segments') AS e)
  = (public.get_audience_summary('test-audience-notiers')->>'total')::int,
  'no tiers counts add up to total'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM jsonb_array_elements(public.get_audience_summary('test-audience-notiers')->'segments') AS e
    WHERE e->>'segment' = 'members'
  ),
  'no tiers summary has no members segment'
);

SELECT is(
  (SELECT gs.segment FROM public.get_audience_segments('test-audience-notiers') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-notiers' AND p.display_name = 'AUD N20'),
  'casual',
  'leftover subscription does not qualify as member without tiers'
);

SELECT is(
  public.get_audience_summary('test-audience-single')->>'has_profile_types',
  'false',
  'single profile type community reports has_profile_types false'
);

SELECT is(
  public.get_audience_summary('test-audience-notiers')->>'has_members',
  'false',
  'no tiers community reports has_members false'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM public.get_audience_segments('test-audience-full') AS gs
    JOIN public.profiles AS p ON p.id = gs.profile_id
    WHERE p.tenant_id = 'test-audience-full' AND p.display_name = 'AUD F18'
  ),
  'profile 18 does not appear in full tenant results'
);

BEGIN;

INSERT INTO public.profiles (display_name, tenant_id, username, roles, auth_id, profile_type, last_active, last_visited) VALUES
  ('AUD E03', 'test-audience-edge', 'aud-e03', NULL, '00000000-0000-4000-8000-000000000403', (SELECT id FROM public.profile_types WHERE tenant_id = 'test-audience-edge' AND name = 'member'), now() - interval '90 days', now() - interval '90 days');

INSERT INTO public.stripe_subscriptions (auth_id, stripe_customer_id, stripe_subscription_id, status, pause_scheduled_at, cancel_at, tenant_id) VALUES
  ('00000000-0000-4000-8000-000000000403', 'cus-aud-403', 'sub-aud-edge-03', 'past_due', NULL, NULL, 'test-audience-edge');

SELECT results_eq(
  $$SELECT p.display_name || ':' || gs.segment FROM public.get_audience_segments('test-audience-edge') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-edge' ORDER BY p.display_name$$,
  $$SELECT x FROM (VALUES ('AUD E01:core'), ('AUD E02:active'), ('AUD E03:active'), ('AUD E04:casual')) AS v(x) ORDER BY x$$,
  'edge profiles land in expected segments'
);

SELECT is(
  public.get_audience_summary('test-audience-edge'),
  '{"total":4,"segments":[{"segment":"core","count":1},{"segment":"members","count":0},{"segment":"active","count":2},{"segment":"casual","count":1}],"has_members":true,"has_profile_types":true,"has_messaging":true}'::jsonb,
  'edge summary includes zero-count members segment'
);

SELECT ok(
  (SELECT COALESCE(SUM((e->>'count')::int), 0) FROM jsonb_array_elements(public.get_audience_summary('test-audience-edge')->'segments') AS e)
  = (public.get_audience_summary('test-audience-edge')->>'total')::int,
  'edge counts add up to total'
);

SELECT is(
  (SELECT gs.segment FROM public.get_audience_segments('test-audience-edge') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-edge' AND p.display_name = 'AUD E02'),
  'active',
  'canceled subscription with future cancel_at does not qualify as member'
);

SELECT is(
  (SELECT gs.segment FROM public.get_audience_segments('test-audience-edge') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-edge' AND p.display_name = 'AUD E03'),
  'active',
  'last_active exactly 90 days ago counts as active'
);

SELECT is(
  (SELECT gs.segment FROM public.get_audience_segments('test-audience-edge') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-edge' AND p.display_name = 'AUD E03'),
  'active',
  'past_due subscription does not qualify as member'
);

SELECT is(
  (SELECT gs.segment FROM public.get_audience_segments('test-audience-edge') AS gs JOIN public.profiles AS p ON p.id = gs.profile_id WHERE p.tenant_id = 'test-audience-edge' AND p.display_name = 'AUD E04'),
  'casual',
  'last_active 91 days ago does not count as active'
);

COMMIT;

DELETE FROM public.profile_badges_relations WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.stripe_subscriptions WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.profiles WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.stripe_tier_config WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.profile_badges WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.profile_types WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM public.tenant_settings WHERE tenant_id IN ('test-audience-full', 'test-audience-single', 'test-audience-notiers', 'test-audience-edge', 'test-audience-other');
DELETE FROM auth.users WHERE id IN ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000104', '00000000-0000-4000-8000-000000000105', '00000000-0000-4000-8000-000000000106', '00000000-0000-4000-8000-000000000107', '00000000-0000-4000-8000-000000000108', '00000000-0000-4000-8000-000000000109', '00000000-0000-4000-8000-000000000110', '00000000-0000-4000-8000-000000000111', '00000000-0000-4000-8000-000000000112', '00000000-0000-4000-8000-000000000113', '00000000-0000-4000-8000-000000000114', '00000000-0000-4000-8000-000000000115', '00000000-0000-4000-8000-000000000116', '00000000-0000-4000-8000-000000000117', '00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000205', '00000000-0000-4000-8000-000000000213', '00000000-0000-4000-8000-000000000214', '00000000-0000-4000-8000-000000000215', '00000000-0000-4000-8000-000000000219', '00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000312', '00000000-0000-4000-8000-000000000313', '00000000-0000-4000-8000-000000000316', '00000000-0000-4000-8000-000000000320', '00000000-0000-4000-8000-000000000401', '00000000-0000-4000-8000-000000000402', '00000000-0000-4000-8000-000000000403', '00000000-0000-4000-8000-000000000404');

SELECT * FROM finish();
