import { observer } from 'mobx-react';
import { Button, Icon } from 'oa-components';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { headings } from 'src/pages/UserSettings/labels';
import { stripeService } from 'src/services/stripeService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Flex, Heading, Image, Text } from 'theme-ui';
import { Accordion } from '@/components/ui/accordion';
import { ChangeEmailForm } from './content/sections/ChangeEmail.form';
import { ChangePasswordForm } from './content/sections/ChangePassword.form';
import { DeleteAccountForm } from './content/sections/DeleteAccount.form';

export const SettingsPageAccount = observer(() => {
  const { profile } = useProfileStore();
  const [hasSubscription, setHasSubscription] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    stripeService.getSubscriptionStatus().then((status) => {
      if (status?.hasSubscription) {
        setHasSubscription(true);
      }
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsRedirecting(false);
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const tierBadge = profile?.badges
    ?.filter((badge) => badge.premiumTier && badge.imageUrl)
    .sort((a, b) => (b.premiumTier ?? 0) - (a.premiumTier ?? 0))[0];

  const handleManageSubscription = async () => {
    setIsRedirecting(true);
    const url = await stripeService.createPortalSession();
    if (url) {
      window.location.href = url;
    } else {
      setIsRedirecting(false);
    }
  };

  return (
    <Flex
      sx={{
        justifyContent: 'space-between',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <Flex sx={{ flexDirection: 'column', gap: 1 }}>
        <Heading as="h2">{headings.accountSettings}</Heading>
        <Text variant="quiet">Here you can manage the core settings of your account.</Text>
      </Flex>

      {hasSubscription && (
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
            {tierBadge ? (
              <Image
                src={tierBadge.imageUrl}
                alt={tierBadge.displayName}
                sx={{
                  width: 45,
                  height: 45,
                  flexShrink: 0,
                  objectFit: 'contain',
                }}
              />
            ) : (
              <Icon glyph="supporter" size={45} sx={{ color: '#d61f30' }} />
            )}
            <Flex sx={{ flexDirection: 'column', flex: 1, gap: 2 }}>
              <Heading as="h2" variant="small">
                Manage your subscription
              </Heading>
              <Text variant="quiet">
                Update your payment method, view invoices, or cancel your subscription.
              </Text>
            </Flex>
          </Flex>
          <Button
            data-cy="manage-subscription"
            type="button"
            variant="primary"
            disabled={isRedirecting}
            onClick={handleManageSubscription}
          >
            {isRedirecting ? 'Redirecting...' : 'Manage subscription'}
          </Button>
        </Flex>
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
            <Icon glyph="supporter" size={45} sx={{ color: '#d61f30' }} />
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
            <Button type="button" variant="primary">
              Support us
            </Button>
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
