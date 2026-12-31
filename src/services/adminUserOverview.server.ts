import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminMembershipStatus, AdminUserOverview, Database, DBProfile } from 'oa-shared';
import { NotificationsPreferencesDefaults } from 'oa-shared';
import { getSecret } from 'src/services/secretsService.server';
import { stripeCustomerUrl } from 'src/services/stripeEvents.server';

type Client = SupabaseClient<Database>;

type Subscription = {
  status: string;
  cancel_at: string | null;
  pause_scheduled_at: string | null;
};

export const membershipStatusOf = (
  subscriptions: Subscription[],
  now = new Date(),
): AdminMembershipStatus | null => {
  const current = subscriptions.find(
    ({ status, cancel_at }) =>
      status === 'paused' || (status === 'active' && (!cancel_at || new Date(cancel_at) > now)),
  );

  if (!current) {
    return null;
  }
  if (current.status === 'paused') {
    return 'paused';
  }
  if (current.cancel_at) {
    return 'set_to_end';
  }
  return current.pause_scheduled_at ? 'pause_planned' : 'active';
};

const getMembership = async (client: Client, authId: string, tenantId: string) => {
  const [subscriptions, customers] = await Promise.all([
    client
      .from('stripe_subscriptions')
      .select('status, cancel_at, pause_scheduled_at')
      .eq('tenant_id', tenantId)
      .eq('auth_id', authId)
      .order('updated_at', { ascending: false }),
    client
      .from('stripe_customers')
      .select('stripe_customer_id')
      .eq('tenant_id', tenantId)
      .eq('auth_id', authId)
      .order('created_at', { ascending: false })
      .limit(1),
  ]);
  const customerId = customers.data?.[0]?.stripe_customer_id;
  let stripeUrl: string | null = null;

  if (customerId) {
    const key = await getSecret('STRIPE_SECRET_KEY', '');
    stripeUrl = stripeCustomerUrl(customerId, key.includes('_live_'));
  }

  return { membership: membershipStatusOf(subscriptions.data ?? []), stripeUrl };
};

const countShareEvents = async (
  client: Client,
  profileId: number,
  tenantId: string,
  event: 'shared' | 'visit',
) => {
  const { count } = await client
    .from('share_events')
    .select('id', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .eq('profile_id', profileId)
    .eq('event', event);

  return count ?? 0;
};

export const getAdminUserOverview = async (
  client: Client,
  profile: DBProfile,
  tenantId: string,
): Promise<AdminUserOverview> => {
  const authId = profile.auth_id;
  const [auth, membership, preferences, code, shares, visits, download] = await Promise.all([
    authId ? client.auth.admin.getUserById(authId) : null,
    authId ? getMembership(client, authId, tenantId) : { membership: null, stripeUrl: null },
    client
      .from('notifications_preferences')
      .select('comments, replies, research_updates, content_reach, is_unsubscribed')
      .eq('tenant_id', tenantId)
      .eq('user_id', profile.id)
      .maybeSingle(),
    client
      .from('ambassador_codes')
      .select('code, active')
      .eq('tenant_id', tenantId)
      .eq('profile_id', profile.id)
      .maybeSingle(),
    countShareEvents(client, profile.id, tenantId, 'shared'),
    countShareEvents(client, profile.id, tenantId, 'visit'),
    client
      .from('new_member_checklist')
      .select('step')
      .eq('tenant_id', tenantId)
      .eq('profile_id', profile.id)
      .eq('step', 'download_app')
      .maybeSingle(),
  ]);
  const user = auth?.data.user;
  const emails = preferences.data ?? NotificationsPreferencesDefaults;
  const pin = profile.pin?.[0];

  return {
    email: user?.email ?? null,
    emailConfirmed: !!user?.email_confirmed_at,
    lastSignInAt: user?.last_sign_in_at ?? null,
    lastVisited: profile.last_visited ?? null,
    mapPin: pin ? { name: pin.name ?? null, country: pin.country ?? null } : null,
    ...membership,
    emails: {
      comments: emails.comments,
      replies: emails.replies,
      researchUpdates: emails.research_updates,
      newsReach: emails.content_reach,
      isUnsubscribed: !!emails.is_unsubscribed,
    },
    sharing: {
      ambassadorCode: code.data?.active ? code.data.code : null,
      shares,
      visits,
      hasDownloadedApp: !!download.data,
    },
  };
};
