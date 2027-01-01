import { theme } from 'oa-themes';
import { type INavMenuEntry, isNavEntryActive } from 'src/pages/PageList';
import { Flex } from 'theme-ui';
import { useTargetPathname } from '@/hooks/use-target-pathname';
import { MOBILE_NAV_HEIGHT } from '../navLayout';
import { NavDivider } from './NavDivider';
import { NavDropdown } from './NavDropdown';
import { NavItem } from './NavItem';
import { useScrollToCurrentPage } from './useScrollToCurrentPage';

interface IProps {
  navigation: INavMenuEntry[];
  label: string;
  compact?: boolean;
}

export const MobileBottomNav = ({ navigation, label, compact }: IProps) => {
  const pathname = useTargetPathname();
  const navRef = useScrollToCurrentPage();
  const anyActive = navigation.some((entry) => isNavEntryActive(entry, pathname));

  return (
    <Flex
      as="nav"
      ref={navRef}
      aria-label={label}
      data-cy="mobile-bottom-nav"
      sx={{
        display: ['flex', 'flex', 'none'],
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: MOBILE_NAV_HEIGHT,
        zIndex: theme.zIndex.header,
        backgroundColor: 'white',
        borderTop: '1px solid #ddd',
        boxShadow: 'bottomNav',
        justifyContent: 'space-around',
        alignItems: 'center',
        px: ['8px', '16px'],
        py: '8px',
        ...(compact && {
          justifyContent: 'space-between',
          gap: '4px',
          overflowX: 'auto',
          scrollbarWidth: 'none',
          '& > *': { flex: 'none' },
        }),
      }}
    >
      {navigation.map((entry) => {
        if (entry.kind === 'divider') {
          return <NavDivider key={entry.id} variant="tab" />;
        }

        const active = isNavEntryActive(entry, pathname);
        const dimmed = anyActive && !active;

        return entry.kind === 'leaf' ? (
          <NavItem
            key={entry.leaf.path}
            variant="tab"
            to={entry.leaf.path}
            icon={entry.leaf.icon}
            title={entry.leaf.title}
            active={active}
            dimmed={dimmed}
            branded={compact}
          />
        ) : (
          <NavDropdown
            key={entry.group.id}
            variant="tab"
            group={entry.group}
            active={active}
            dimmed={dimmed}
          />
        );
      })}
    </Flex>
  );
};

export default MobileBottomNav;
