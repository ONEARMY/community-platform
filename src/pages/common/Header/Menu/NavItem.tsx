import type { Theme } from '@emotion/react';
import styled from '@emotion/styled';
import { Link, useLocation } from 'react-router';
import type { NavIcon } from 'src/pages/PageList';
import ChevronDownIcon from '@/components/ui/icons/chevron-down.svg?react';

export type NavVariant = 'desktop' | 'tab';

const itemStyles = ({ theme }: { theme: Theme }) => `
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  letter-spacing: 0.02em;
  line-height: 1.2;
  color: ${theme.colors.black};
  background: transparent;
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.15s ease;
  & svg {
    flex: none;
  }
  &:hover {
    background: ${theme.colors.background};
  }
  &.tab {
    flex-direction: column;
    gap: 0;
    padding: 8px;
    font-size: 13px;
    letter-spacing: 0.02em;
    text-align: center;
  }
  &.compact {
    @media (max-width: ${theme.breakpoints[2]}) {
      padding: 8px 6px;
    }
  }
  &.dimmed {
    opacity: 0.54;
  }
  &.active {
    background: ${theme.colors.background};
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.1);
    opacity: 1;
  }
  &.active.branded {
    background: var(--color-primary-soft);
  }
`;

const NavLinkItem = styled(Link)`
  font-family: ${({ theme }) => theme.fonts.nav};
  ${itemStyles}
`;

const NavButtonItem = styled.button`
  font-family: ${({ theme }) => theme.fonts.nav};
  ${itemStyles}
`;

interface IProps {
  title: string;
  icon: NavIcon;
  variant?: NavVariant;
  to?: string;
  onClick?: () => void;
  active?: boolean;
  dimmed?: boolean;
  compact?: boolean;
  branded?: boolean;
  showChevron?: boolean;
  expanded?: boolean;
}

export const NavItem = ({
  title,
  icon: ItemIcon,
  variant = 'desktop',
  to,
  onClick,
  active,
  dimmed,
  compact,
  branded,
  showChevron,
  expanded,
}: IProps) => {
  const location = useLocation();
  const isTab = variant === 'tab';
  const iconSize = isTab ? 32 : 22;

  const className =
    [
      isTab && 'tab',
      compact && 'compact',
      branded && 'branded',
      dimmed && 'dimmed',
      active && 'active',
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  const content = (
    <>
      <ItemIcon width={iconSize} height={iconSize} aria-hidden="true" />
      <span>{title}</span>
      {showChevron && <ChevronDownIcon aria-hidden="true" className="size-2.5" />}
    </>
  );

  if (to) {
    return (
      <NavLinkItem
        to={to}
        className={className}
        aria-current={active ? 'page' : undefined}
        data-cy="page-link"
        onClick={(e) => {
          if (location.pathname === to) {
            e.preventDefault();
          }
          onClick?.();
        }}
      >
        {content}
      </NavLinkItem>
    );
  }

  return (
    <NavButtonItem
      type="button"
      className={className}
      data-cy="page-link"
      aria-expanded={expanded}
      onClick={onClick}
    >
      {content}
    </NavButtonItem>
  );
};

export default NavItem;
