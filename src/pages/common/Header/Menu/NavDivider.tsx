import { Box } from 'theme-ui';
import type { NavVariant } from './NavItem';

export const NavDivider = ({ variant = 'desktop' }: { variant?: NavVariant }) => {
  const isTab = variant === 'tab';

  return (
    <Box
      aria-hidden="true"
      sx={{
        flex: 'none',
        width: '1px',
        height: isTab ? '32px' : '22px',
        mt: isTab ? '16px' : 0,
        backgroundColor: '#8c8c8c',
      }}
    />
  );
};
