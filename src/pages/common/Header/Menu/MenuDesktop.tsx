import { type INavMenuEntry, isNavEntryActive } from 'src/pages/PageList';
import { Flex } from 'theme-ui';
import { useTargetPathname } from '@/hooks/use-target-pathname';

import { NavDivider } from './NavDivider';
import { NavDropdown } from './NavDropdown';
import { NavItem } from './NavItem';
import { useScrollToCurrentPage } from './useScrollToCurrentPage';

interface IProps {
  navigation: INavMenuEntry[];
  label: string;
  compact?: boolean;
}

export const MenuDesktop = ({ navigation, label, compact }: IProps) => {
  const pathname = useTargetPathname();
  const navRef = useScrollToCurrentPage();

  return (
    <Flex
      as="nav"
      ref={navRef}
      aria-label={label}
      sx={{
        alignItems: 'center',
        gap: '16px',
        display: ['none', 'none', 'flex'],
        ...(compact && {
          gap: [0, 0, 0, '16px'],
          position: 'relative',
          minWidth: 0,
          overflowX: 'auto',
          scrollbarWidth: 'none',
          '& > *': { flex: 'none' },
        }),
      }}
    >
      {navigation.map((entry) => {
        if (entry.kind === 'divider') {
          return <NavDivider key={entry.id} />;
        }

        const active = isNavEntryActive(entry, pathname);

        return entry.kind === 'leaf' ? (
          <NavItem
            key={entry.leaf.path}
            to={entry.leaf.path}
            icon={entry.leaf.icon}
            title={entry.leaf.title}
            active={active}
            compact={compact}
            branded={compact}
          />
        ) : (
          <NavDropdown key={entry.group.id} group={entry.group} active={active} />
        );
      })}
    </Flex>
  );
};

export default MenuDesktop;
