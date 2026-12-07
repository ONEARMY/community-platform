import { discordServiceServer } from './discordService.server';

export type BillingInterval = 'day' | 'week' | 'month' | 'year';

const INTERVAL_WORDS: Record<BillingInterval, string> = {
  day: 'daily',
  week: 'weekly',
  month: 'monthly',
  year: 'yearly',
};

export const isBillingInterval = (interval: string): interval is BillingInterval =>
  Object.hasOwn(INTERVAL_WORDS, interval);

type ProfileIdentity = { id: number; displayName: string | null };

export const supporterName = (
  customer: { name: string | null; email: string | null } | null,
  profile?: ProfileIdentity | null,
): string =>
  profile?.displayName?.trim() ||
  customer?.name?.trim() ||
  (profile ? `profile #${profile.id}` : 'Someone');

export const supporterProfileUrl = (siteUrl: string, profileId: number | null) =>
  profileId ? `${siteUrl}/u/${profileId}` : null;

export const membershipNotifications = () => {
  const post = (message: string) => {
    const webhookUrl = process.env.DISCORD_MEMBERSHIP_WEBHOOK_URL;

    if (!webhookUrl) {
      return;
    }

    discordServiceServer.postWebhookRequest(message, webhookUrl);
  };

  return {
    newSupporter(name: string, tierName: string | null, amount: string, url: string | null) {
      const description = tierName ? `a new ${tierName} Supporter` : 'a new Supporter';
      const link = url ? `\n<${url}>` : '';

      post(`🆕 ${name} is now ${description} (${amount})${link}`);
    },

    recurringPayment(
      name: string,
      tierName: string | null,
      interval: BillingInterval | null,
      amount: string,
    ) {
      const description = [interval ? INTERVAL_WORDS[interval] : null, tierName, 'membership']
        .filter(Boolean)
        .join(' ');

      post(`🔄 ${name} paid their ${description} (${amount})`);
    },

    paymentFailed(
      name: string,
      tierName: string | null,
      amount: string,
      stripeCustomerUrl: string,
    ) {
      const description = [tierName, 'membership'].filter(Boolean).join(' ');

      post(
        `🚫 ${name} had a failed payment for their ${description} (${amount})\n<${stripeCustomerUrl}>`,
      );
    },

    tierChanged(name: string, fromTierName: string, toTierName: string) {
      post(`🔀 ${name} changed their membership from ${fromTierName} to ${toTierName}`);
    },

    subscriptionCancelled(name: string) {
      post(`💔 ${name} canceled their support`);
    },

    pauseScheduled(name: string, pauseDate: string) {
      post(`🗓️ ${name} will pause their support on ${pauseDate}`);
    },

    scheduledPauseCancelled(name: string) {
      post(`💚 ${name} canceled their planned pause and kept their support`);
    },

    subscriptionPaused(name: string) {
      post(`⏸️ ${name} paused their support`);
    },

    subscriptionPauseEnded(name: string) {
      post(`▶️ ${name} resumed their support after a pause`);
    },

    subscriptionResumed(name: string) {
      post(`💚 ${name} changed their mind and resumed their support`);
    },
  };
};
