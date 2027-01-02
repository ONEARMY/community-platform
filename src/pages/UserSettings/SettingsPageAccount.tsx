import { observer } from 'mobx-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { type SubscriptionStatus, stripeService } from 'src/services/stripeService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Flex, Heading, Text } from 'theme-ui';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import SupporterIcon from '@/components/ui/icons/supporter.svg?react';
import { ChangeEmailForm } from './content/sections/ChangeEmail.form';
import { ChangePasswordForm } from './content/sections/ChangePassword.form';
import { DeleteAccountForm } from './content/sections/DeleteAccount.form';
import { MembershipCard } from './MembershipCard';

export const SettingsPageAccount = observer(() => {
  const profileStore = useProfileStore();
  const { profile } = profileStore;
  const [subscription, setSubscription] = useState<SubscriptionStatus['subscription']>(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasSubscription = subscription !== null;

  const loadSubscription = async () => {
    const status = await stripeService.getSubscriptionStatus();
    if (!status) {
      return;
    }
    setSubscription(status?.hasSubscription ? status.subscription : null);
    setIsLoading(false);
  };

  const refreshMembership = async () => {
    await Promise.all([loadSubscription(), profileStore.refresh()]);
  };

  useEffect(() => {
    loadSubscription();
  }, []);

  const tierBadge = profile?.badges
    ?.filter((badge) => badge.premiumTier && badge.imageUrl)
    .sort((a, b) => (b.premiumTier ?? 0) - (a.premiumTier ?? 0))[0];

  return (
    <Flex
      sx={{
        justifyContent: 'space-between',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <Flex sx={{ flexDirection: 'column', gap: 1 }}>
        <Heading as="h2">Account settings</Heading>
        <Text variant="quiet">Manage the core settings of your account.</Text>
      </Flex>

      {subscription && (
        <MembershipCard
          subscription={subscription}
          tier={tierBadge && { displayName: tierBadge.displayName, imageUrl: tierBadge.imageUrl }}
          onChange={refreshMembership}
        />
      )}

      {!isLoading && !hasSubscription && (
        <Flex
          sx={{
            alignItems: 'flex-start',
            backgroundColor: 'offWhite',
            borderRadius: 3,
            flexDirection: 'column',
            padding: 4,
            gap: [2, 4],
          }}
        >
          <Flex sx={{ flexDirection: 'row', gap: [2, 4] }}>
            <SupporterIcon aria-hidden="true" className="size-11 shrink-0" />
            <Flex sx={{ flexDirection: 'column', flex: 1, gap: 2 }}>
              <Heading as="h2" variant="small">
                Become a supporter
              </Heading>
              <Text variant="quiet">
                As a supporter you get a badge on the platform, special insights and voting rights
                on decisions.
              </Text>
            </Flex>
          </Flex>
          <Link to="/support">
            <Button type="button">Support us</Button>
          </Link>
        </Flex>
      )}
      <Accordion multiple>
        <ChangePasswordForm />
        <ChangeEmailForm />
        <DeleteAccountForm hasSubscription={hasSubscription} />
      </Accordion>
    </Flex>
  );
});
