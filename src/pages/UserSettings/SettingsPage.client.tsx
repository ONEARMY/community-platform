import { observer } from 'mobx-react';
import { UserRole } from 'oa-shared';
import { useContext, useMemo } from 'react';
import { useLocation } from 'react-router';
import { isModuleSupported, MODULE } from 'src/modules';
import { completeProfileLabels } from 'src/pages/UserSettings/labels';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Tabs } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';
import { TenantContext } from '../common/TenantContext';
import { useImpactMetrics } from '../User/impact/useImpactMetrics';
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
import AccountIcon from '@/components/ui/icons/account.svg?react';
import ImpactIcon from '@/components/ui/icons/impact.svg?react';
import MapIcon from '@/components/ui/icons/map.svg?react';
import MegaphoneIcon from '@/components/ui/icons/megaphone.svg?react';
import ProfileIcon from '@/components/ui/icons/profile.svg?react';
import SupporterIcon from '@/components/ui/icons/supporter.svg?react';

export const SettingsPage = observer(() => {
  const tenantContext = useContext(TenantContext);
  const { isComplete, missingFields, profile, isUserAuthorized } = useProfileStore();
  const { pathname } = useLocation();
  const isMobile = useIsMobile();
  const impactMetrics = useImpactMetrics();

  const isMember = !profile?.type?.isSpace;
  const showImpactTab = !isMember && tenantContext?.showImpact && impactMetrics.length > 0;
  const showMapTab = isModuleSupported(tenantContext?.supportedModules || '', MODULE.MAP);
  const showAmbassadorTab = isUserAuthorized(UserRole.BETA_TESTER);

  const tabs: ISettingsTab[] = useMemo(
    () => [
      {
        ...SETTINGS_TABS.find((t) => t.route === '/settings/profile')!,
        header: isComplete === false && (
          <div className="flex flex-col gap-2" data-cy="CompleteProfileHeader">
            <h3 className="font-heading text-xl">{completeProfileLabels.heading}</h3>
            <p className="italic text-sm">
              To comment or post, share a little about yourself first.
            </p>
            {missingFields && missingFields.length > 0 && (
              <div className="text-sm">
                Missing required fields:
                <ul className="mt-1 list-disc pl-6">
                  {missingFields.map((field) => (
                    <li key={field}>{field}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ),
        preBody: OrganisationModerationSection,
        body: SettingsPageUserProfile,
        bare: true,
        icon: ProfileIcon,
      },
      ...(showMapTab
        ? [
            {
              ...SETTINGS_TABS.find((t) => t.route === '/settings/map')!,
              body: SettingsPageMapPin,
              icon: MapIcon,
            },
          ]
        : []),
      ...(showImpactTab
        ? [
            {
              ...SETTINGS_TABS.find((t) => t.route === '/settings/impact')!,
              body: SettingsPageImpact,
              icon: ImpactIcon,
            },
          ]
        : []),
      {
        ...SETTINGS_TABS.find((t) => t.route === '/settings/notifications')!,
        body: SettingsPageNotifications,
        icon: MegaphoneIcon,
      },
      ...(showAmbassadorTab
        ? [
            {
              ...SETTINGS_TABS.find((t) => t.route === '/settings/ambassador')!,
              body: SettingsPageAmbassador,
              icon: SupporterIcon,
            },
          ]
        : []),
      {
        ...SETTINGS_TABS.find((t) => t.route === '/settings/account')!,
        body: SettingsPageAccount,
        icon: AccountIcon,
      },
    ],
    [showMapTab, showImpactTab, showAmbassadorTab, isComplete, missingFields],
  );

  if (!profile) {
    return null;
  }

  return (
    <div className="w-full max-w-200 self-center px-2 pt-3 sm:px-0 sm:pt-5 desktop-nav:pt-10">
      <Tabs value={pathname} orientation={isMobile ? 'horizontal' : 'vertical'}>
        <SettingsFormTabList tabs={tabs} />
        {tabs.map((tab) => (
          <SettingsFormTab key={tab.title} value={tab.route} tab={tab} />
        ))}
      </Tabs>
    </div>
  );
});
