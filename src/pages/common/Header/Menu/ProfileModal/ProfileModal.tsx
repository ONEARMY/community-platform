import type { Theme } from '@emotion/react';
import styled from '@emotion/styled';
import { countries } from 'countries-list';
import { countryToAlpha2 } from 'country-to-iso';
import { observer } from 'mobx-react';
import { Icon, ReturnPathLink } from 'oa-components';
import { UserRole } from 'oa-shared';
import { theme } from 'oa-themes';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import { trackEvent } from 'src/common/Analytics';
import { AuthWrapper } from 'src/common/AuthWrapper';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Avatar, Box, Flex, Image, Text } from 'theme-ui';
import { FlagIcon } from '@/components/ui/flag-icon';
import { MemberBadge } from '@/components/ui/member-badge';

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

const RowReturnLink = styled(ReturnPathLink)`
  font-family: ${({ theme }) => theme.fonts.nav};
  ${rowStyles}
  opacity: 0.55;
`;

type ProfileGlyph = 'nav-profile' | 'nav-settings' | 'nav-supporter' | 'nav-logout';

const RowContent = ({
  icon,
  imageUrl,
  children,
}: {
  icon: ProfileGlyph;
  imageUrl?: string;
  children: ReactNode;
}) => (
  <>
    {imageUrl ? (
      <Image
        src={imageUrl}
        alt=""
        sx={{ width: 22, height: 22, flexShrink: 0, objectFit: 'contain' }}
      />
    ) : (
      <Icon glyph={icon} size={22} />
    )}
    <span>{children}</span>
  </>
);

export const ProfileModal = observer(({ onClose }: { onClose: () => void }) => {
  const { profile, upgradeBadgeForCurrentUser: upgradeBadge } = useProfileStore();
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
        minWidth: '237px',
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

      <Flex sx={{ flexDirection: 'column', gap: '16px' }}>
        <RowLink to={profilePath} data-cy="menu-Profile">
          <RowContent icon="nav-profile">Profile</RowContent>
        </RowLink>
        <AuthWrapper>
          <RowLink to="/settings/profile" data-cy="menu-Settings">
            <RowContent icon="nav-settings">Settings</RowContent>
          </RowLink>
        </AuthWrapper>
        <AuthWrapper roleRequired={UserRole.ADMIN}>
          <RowLink to="/admin" data-cy="menu-Admin">
            <RowContent icon="nav-settings">Admin</RowContent>
          </RowLink>
        </AuthWrapper>
        {upgradeBadge?.actionUrl && (
          <RowLink
            to={upgradeBadge.actionUrl}
            data-cy="menu-Supporter"
            onClick={() =>
              trackEvent({
                action: 'clickSupport',
                category: 'profiles',
                label: upgradeBadge.actionLabel,
              })
            }
          >
            <RowContent icon="nav-supporter" imageUrl={upgradeBadge.imageUrl}>
              {upgradeBadge.actionLabel}
            </RowContent>
          </RowLink>
        )}
        <RowReturnLink to="/logout" data-cy="menu-Logout">
          <RowContent icon="nav-logout">Log out</RowContent>
        </RowReturnLink>
      </Flex>
    </Box>
  );
});
