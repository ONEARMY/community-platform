import { useLocation } from 'react-router';
import { type INavMenuEntry, isNavEntryActive } from 'src/pages/PageList';
import { Flex } from 'theme-ui';

import { NavDivider } from './NavDivider';
import { NavDropdown } from './NavDropdown';
import { NavItem } from './NavItem';

interface IProps {
  navigation: INavMenuEntry[];
  label: string;
  compact?: boolean;
}

export const MenuDesktop = ({ navigation, label, compact }: IProps) => {
  const { pathname } = useLocation();

  return (
    <Flex
      as="nav"
      aria-label={label}
      sx={{
        alignItems: 'center',
        gap: '16px',
        display: ['none', 'none', 'flex'],
        ...(compact && {
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
          rowGap: 0,
          columnGap: [0, 0, 0, '16px'],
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
          />
        ) : (
          <NavDropdown key={entry.group.id} group={entry.group} active={active} />
        );
      })}
    </Flex>
  );
};

export default MenuDesktop;
