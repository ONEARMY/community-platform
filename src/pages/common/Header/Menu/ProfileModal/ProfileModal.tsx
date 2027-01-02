import type { Theme } from '@emotion/react';
import styled from '@emotion/styled';
import { countries } from 'countries-list';
import { countryToAlpha2 } from 'country-to-iso';
import { observer } from 'mobx-react';
import { UserRole } from 'oa-shared';
import { theme } from 'oa-themes';
import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { AuthWrapper } from 'src/common/AuthWrapper';
import { pageTitle as growPageTitle } from 'src/pages/Grow/labels';
import { NewMemberChecklistMenuItem } from 'src/pages/News/NewMemberChecklistMenuItem';
import type { NavIcon } from 'src/pages/PageList';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Avatar, Box, Divider, Flex, Text } from 'theme-ui';
import { FlagIcon } from '@/components/ui/flag-icon';
import ExternalUrlIcon from '@/components/ui/icons/external-url.svg?react';
import NavAdmin from '@/components/ui/icons/nav-admin.svg?react';
import NavDesignGuide from '@/components/ui/icons/nav-design-guide.svg?react';
import NavEditProfile from '@/components/ui/icons/nav-edit-profile.svg?react';
import NavLogout from '@/components/ui/icons/nav-logout.svg?react';
import NavProfile from '@/components/ui/icons/nav-profile.svg?react';
import NavSettings from '@/components/ui/icons/nav-settings.svg?react';
import NavShare from '@/components/ui/icons/nav-share.svg?react';
import NavSupporter from '@/components/ui/icons/nav-supporter.svg?react';
import { MemberBadge } from '@/components/ui/member-badge';
import { useReturnPath } from '@/hooks/use-return-path';

const rowStyles = ({ theme }: { theme: Theme }) => `
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  padding: 8px 4px;
  border-radius: 4px;
  font-size: 14px;
  letter-spacing: 0.02em;
  color: ${theme.colors.black};
  text-decoration: none;
  cursor: pointer;
  &:hover,
  &.active {
    background: ${theme.colors.background};
  }
`;

const RowLink = styled(NavLink)`
  font-family: ${({ theme }) => theme.fonts.nav};
  ${rowStyles}
`;

const RowExternalLink = styled.a`
  font-family: ${({ theme }) => theme.fonts.nav};
  ${rowStyles}
`;

const RowReturnLink = styled(Link)`
  font-family: ${({ theme }) => theme.fonts.nav};
  ${rowStyles}
  opacity: 0.55;
`;

const RowContent = ({ icon: RowIcon, children }: { icon: NavIcon; children: ReactNode }) => (
  <>
    <RowIcon width={22} height={22} aria-hidden="true" />
    <span>{children}</span>
  </>
);

const RowDivider = () => <Divider sx={{ my: 0, borderColor: 'popoverBorder' }} />;

export const ProfileModal = observer(({ onClose }: { onClose: () => void }) => {
  const logoutPath = useReturnPath('/logout');
  const { profile } = useProfileStore();
  const profilePath = profile?.username ? '/u/' + profile.username : '/settings/profile';

  const rawCountry = profile?.country?.trim() || null;
  const iso2 = rawCountry ? countryToAlpha2(rawCountry) : null;
  const countryData = iso2 ? countries[iso2 as keyof typeof countries] : undefined;
  const countryName = countryData?.name || rawCountry;

  return (
    <Box
      data-cy="user-menu-list"
      sx={{
        position: 'absolute',
        top: '-17px',
        right: ['-9px', null, '-17px'],
        zIndex: theme.zIndex.modalProfile,
        minWidth: '280px',
        maxWidth: 'calc(100vw - 16px)',
        bg: 'white',
        borderRadius: '8px',
        border: '1px solid',
        borderColor: 'popoverBorder',
        boxShadow: 'popover',
        padding: '16px 8px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
      }}
    >
      <Flex
        sx={{
          gap: '8px',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          pl: '8px',
          pr: [0, null, '8px'],
        }}
      >
        <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {profile?.displayName && (
            <Text
              sx={{
                fontFamily: 'nav',
                fontSize: '15px',
                fontWeight: 'bold',
                letterSpacing: '0.02em',
                lineHeight: 1.2,
                color: 'black',
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {profile.displayName}
            </Text>
          )}
          {rawCountry && (
            <Flex sx={{ alignItems: 'center', gap: '6px' }}>
              {iso2 && countryData && <FlagIcon countryCode={iso2} size="sm" />}
              <Text
                sx={{
                  fontFamily: 'nav',
                  fontSize: '12px',
                  letterSpacing: '0.02em',
                  lineHeight: 1.2,
                  color: 'darkGrey',
                  whiteSpace: 'nowrap',
                }}
              >
                {countryName}
              </Text>
            </Flex>
          )}
        </Box>
        <Box onClick={onClose} sx={{ display: 'flex', flexShrink: 0, cursor: 'pointer' }}>
          {profile?.photo ? (
            <Avatar
              src={profile.photo.publicUrl}
              loading="lazy"
              sx={{ width: '32px', height: '32px', objectFit: 'cover' }}
            />
          ) : (
            <MemberBadge profileType={profile?.type || undefined} size="sm" />
          )}
        </Box>
      </Flex>

      <NewMemberChecklistMenuItem onClose={onClose} />

      <Flex sx={{ flexDirection: 'column', gap: '16px' }}>
        <RowLink to={profilePath} data-cy="menu-Profile">
          <RowContent icon={NavProfile}>Profile</RowContent>
        </RowLink>
        <AuthWrapper>
          <RowLink to="/settings/profile" data-cy="menu-EditProfile">
            <RowContent icon={NavEditProfile}>Edit profile</RowContent>
          </RowLink>
          <RowLink to="/grow" data-cy="menu-Grow">
            <RowContent icon={NavShare}>{growPageTitle}</RowContent>
          </RowLink>
          <RowLink to="/settings/account" data-cy="menu-Membership">
            <RowContent icon={NavSupporter}>Your membership</RowContent>
          </RowLink>
          <RowLink to="/settings/notifications" data-cy="menu-Settings">
            <RowContent icon={NavSettings}>Settings</RowContent>
          </RowLink>
        </AuthWrapper>
        <AuthWrapper roleRequired={[UserRole.ADMIN, UserRole.BETA_TESTER]}>
          <RowDivider />
          <AuthWrapper roleRequired={UserRole.ADMIN}>
            <RowLink to="/admin" data-cy="menu-Admin">
              <RowContent icon={NavAdmin}>Admin</RowContent>
            </RowLink>
          </AuthWrapper>
          <RowExternalLink
            href="https://storybook.onearmy.earth"
            target="_blank"
            rel="noopener noreferrer"
            data-cy="menu-DesignGuide"
          >
            <RowContent icon={NavDesignGuide}>
              Design guide <span className="sr-only">(opens in a new tab)</span>
            </RowContent>
            <Box as="span" aria-hidden="true" sx={{ display: 'flex', ml: 'auto' }}>
              <ExternalUrlIcon className="size-3.5" />
            </Box>
          </RowExternalLink>
        </AuthWrapper>
        <RowDivider />
        <RowReturnLink to={logoutPath} data-cy="menu-Logout">
          <RowContent icon={NavLogout}>Log out</RowContent>
        </RowReturnLink>
      </Flex>
    </Box>
  );
});
