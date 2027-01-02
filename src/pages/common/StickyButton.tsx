import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { MOBILE_NAV_HEIGHT } from 'src/pages/common/Header/navLayout';
import { Box } from 'theme-ui';
import { Button } from '@/components/ui/button';
import Update from '@/components/ui/icons/update.svg?react';

export const StickyButton = () => {
  const location = useLocation();
  const [page, setPage] = useState<string>('');

  useEffect(() => {
    setPage(window.location.href);
  }, [location]);

  const href = `/feedback/#page=${page}`;

  if (location.pathname.startsWith('/support') || location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: [`${MOBILE_NAV_HEIGHT + 8}px`, `${MOBILE_NAV_HEIGHT + 8}px`, 5],
        right: [2, 2, 5],
        display: 'block',
        zIndex: 3000,
      }}
    >
      <a target="_blank" rel="noopener noreferrer" href={href} data-cy="feedback">
        <Button type="button" size="lg" className="max-sm:hidden">
          <Update data-icon="inline-start" aria-hidden="true" />
          Report a problem
        </Button>

        <Button type="button" size="sm" className="sm:hidden">
          <Update data-icon="inline-start" aria-hidden="true" />
          Problem?
        </Button>
      </a>
    </Box>
  );
};
