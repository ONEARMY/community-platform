import { observer } from 'mobx-react';
import type { NotificationDisplay } from 'oa-shared';
import { UserRole } from 'oa-shared';
import { theme } from 'oa-themes';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { AuthWrapper } from 'src/common/AuthWrapper';
import { getSupportedModules } from 'src/modules';
import { AdminBar } from 'src/pages/Admin/AdminBar';
import { ADMIN_NAVIGATION } from 'src/pages/Admin/adminSections';
import Logo from 'src/pages/common/Header/Menu/Logo/Logo';
import MenuDesktop from 'src/pages/common/Header/Menu/MenuDesktop';
import MobileBottomNav from 'src/pages/common/Header/Menu/MobileBottomNav';
import Profile from 'src/pages/common/Header/Menu/Profile/Profile';
import { navLabels } from 'src/pages/common/labels';
import { getNavigation } from 'src/pages/PageList';
import { notificationSupabaseService } from 'src/services/notificationsSupabaseService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Flex, Text } from 'theme-ui';
import { NotificationsContext } from '../NotificationsContext';
import { TenantContext } from '../TenantContext';
import { NotificationsSupabase } from './Menu/Notifications/Notifications';
import { HEADER_HEIGHT_DESKTOP, HEADER_HEIGHT_MOBILE } from './navLayout';

const HIDDEN_PATHS = ['/support'];

interface IProps {
  isAdminArea?: boolean;
}

const Header = observer(({ isAdminArea = false }: IProps) => {
  const { profile } = useProfileStore();
  const tenantContext = useContext(TenantContext);
  const isLoggedIn = !!profile;
  const location = useLocation();

  const showHeader = useMemo(() => {
    const path = location?.pathname;
    return !HIDDEN_PATHS.some((p) => path.startsWith(p));
  }, [location?.pathname]);

  // New notifications states
  const [notificationsSupabase, setNotificationsSupabase] = useState<NotificationDisplay[] | null>(
    null,
  );
  const [isUpdatingNotifications, setIsUpdatingNotifications] = useState<boolean>(true);

  const updateNotifications = async () => {
    setIsUpdatingNotifications(true);
    const notifications = await notificationSupabaseService.getNotifications();
    setNotificationsSupabase(notifications);
    setIsUpdatingNotifications(false);
  };

  useEffect(() => {
    if (isLoggedIn) {
      updateNotifications();
    }
  }, [isLoggedIn]);

  if (!showHeader) {
    return null;
  }

  const getMainNavigation = (userRoles?: string[]) =>
    getNavigation(
      getSupportedModules(tenantContext?.supportedModules || ''),
      tenantContext?.hiddenModules,
      userRoles,
    );
  const menu = isAdminArea ? { label: navLabels.admin, compact: true } : { label: navLabels.main };
  const desktopNavigation = isAdminArea
    ? ADMIN_NAVIGATION
    : getMainNavigation(profile?.roles ?? []);
  const mobileNavigation = isAdminArea ? ADMIN_NAVIGATION : getMainNavigation();

  return (
    <NotificationsContext.Provider
      value={{
        notifications: notificationsSupabase,
        isUpdatingNotifications,
        updateNotifications,
      }}
    >
      {isAdminArea && <AdminBar />}
      <Flex
        as="header"
        data-cy="header"
        sx={{
          backgroundColor: 'white',
          borderBottom: ['1px solid #e7e7e7', '1px solid #e7e7e7', '1px solid #ddd'],
          px: [2, 2, '24px'],
          zIndex: theme.zIndex.header,
          position: 'relative',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          minHeight: [HEADER_HEIGHT_MOBILE, HEADER_HEIGHT_MOBILE, HEADER_HEIGHT_DESKTOP],
        }}
      >
        <Flex sx={{ alignItems: 'center', flex: 'none' }}>
          <Logo />
          {isLoggedIn && (
            <AuthWrapper roleRequired={UserRole.BETA_TESTER} borderLess>
              <Flex className="user-beta-icon" sx={{ alignItems: 'center', marginLeft: 4 }}>
                <Text
                  sx={{
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1.4rem',
                    borderRadius: '4px',
                    padding: '2px 6px',
                    backgroundColor: 'lightgrey',
                  }}
                >
                  BETA
                </Text>
              </Flex>
            </AuthWrapper>
          )}
        </Flex>

        <Flex
          className="menu-desktop"
          sx={{ alignItems: 'center', gap: '24px', position: 'relative', minWidth: 0 }}
        >
          <MenuDesktop {...menu} navigation={desktopNavigation} />
          <Flex sx={{ alignItems: 'center', gap: '8px' }}>
            {isLoggedIn && !isAdminArea && <NotificationsSupabase device="desktop" />}
            <Profile />
          </Flex>
        </Flex>
      </Flex>

      <MobileBottomNav {...menu} navigation={mobileNavigation} />
    </NotificationsContext.Provider>
  );
});

export default Header;
