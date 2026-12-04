import { observer } from 'mobx-react';
import type { availableGlyphs } from 'oa-components';
import { UserRole } from 'oa-shared';
import { useContext, useMemo } from 'react';
import { useLocation } from 'react-router';
import { isModuleSupported, MODULE } from 'src/modules';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Box, Flex, Text } from 'theme-ui';
import { Tabs } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';
import { TenantContext } from '../common/TenantContext';
import { OrganisationModerationSection } from './content/sections/OrganisationModeration.section';
import { SettingsFormTab } from './SettingsFormTab';
import { SettingsFormTabList } from './SettingsFormTabList';
import { SettingsPageAccount } from './SettingsPageAccount';
import { SettingsPageAmbassador } from './SettingsPageAmbassador';
import { SettingsPageImpact } from './SettingsPageImpact';
import { SettingsPageMapPin } from './SettingsPageMapPin';
import { SettingsPageNotifications } from './SettingsPageNotifications';
import { SettingsPageUserProfile } from './SettingsPageUserProfile';
import { SETTINGS_TABS } from './settingsTabs';
import type { ISettingsTab } from './types';

import '../../styles/leaflet.css';

export const SettingsPage = observer(() => {
  const tenantContext = useContext(TenantContext);
  const { isComplete, missingFields, profile, isUserAuthorized } = useProfileStore();
  const { pathname } = useLocation();
  const isMobile = useIsMobile();

  const isMember = !profile?.type?.isSpace;
  const showImpactTab = !isMember && tenantContext?.showImpact;
  const showMapTab = isModuleSupported(tenantContext?.supportedModules || '', MODULE.MAP);
  const showAmbassadorTab = isUserAuthorized(UserRole.BETA_TESTER);

  const tabs: ISettingsTab[] = useMemo(
    () => [
      {
        ...SETTINGS_TABS.find((t) => t.route === '/settings/profile')!,
        header: isComplete === false && (
          <Flex sx={{ gap: 2, flexDirection: 'column' }} data-cy="CompleteProfileHeader">
            <Text as="h3">✏️ Complete your profile</Text>
            <Text>
              In order to post comments or create content, we'd like you to share something about
              yourself.
            </Text>
            {missingFields && missingFields.length > 0 && (
              <Text>
                Missing required fields:
                <ul style={{ margin: '0.5em 0 0 0', paddingLeft: '1.5em' }}>
                  {missingFields.map((field) => (
                    <li key={field}>{field}</li>
                  ))}
                </ul>
              </Text>
            )}
          </Flex>
        ),
        preBody: OrganisationModerationSection,
        body: SettingsPageUserProfile,
        bare: true,
        glyph: 'profile' as availableGlyphs,
      },
      ...(showMapTab
        ? [
            {
              ...SETTINGS_TABS.find((t) => t.route === '/settings/map')!,
              body: SettingsPageMapPin,
              glyph: 'map' as availableGlyphs,
            },
          ]
        : []),
      ...(showImpactTab
        ? [
            {
              ...SETTINGS_TABS.find((t) => t.route === '/settings/impact')!,
              body: SettingsPageImpact,
              glyph: 'impact' as availableGlyphs,
            },
          ]
        : []),
      {
        ...SETTINGS_TABS.find((t) => t.route === '/settings/notifications')!,
        body: SettingsPageNotifications,
        glyph: 'megaphone' as availableGlyphs,
      },
      ...(showAmbassadorTab
        ? [
            {
              ...SETTINGS_TABS.find((t) => t.route === '/settings/ambassador')!,
              body: SettingsPageAmbassador,
              glyph: 'supporter' as availableGlyphs,
            },
          ]
        : []),
      {
        ...SETTINGS_TABS.find((t) => t.route === '/settings/account')!,
        body: SettingsPageAccount,
        glyph: 'account' as availableGlyphs,
      },
    ],
    [showMapTab, showImpactTab, showAmbassadorTab, isComplete, missingFields],
  );

  if (!profile) {
    return null;
  }

  return (
    <Box
      sx={{
        maxWidth: '1000px',
        width: '100%',
        alignSelf: 'center',
        paddingTop: [3, 5, 10],
        paddingX: [2, 0, 0],
      }}
    >
      <Tabs value={pathname} orientation={isMobile ? 'horizontal' : 'vertical'}>
        <SettingsFormTabList tabs={tabs} />
        {tabs.map((tab) => (
          <SettingsFormTab key={tab.title} value={tab.route} tab={tab} />
        ))}
      </Tabs>
    </Box>
  );
});
