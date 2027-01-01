import { Button } from 'oa-components';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { ACADEMY_BAR_HEIGHT, MOBILE_NAV_HEIGHT } from 'src/pages/common/Header/navLayout';
import { Box, Text } from 'theme-ui';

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

  const barHeight = location.pathname.startsWith('/academy-v2') ? ACADEMY_BAR_HEIGHT : 0;
  const mobileBottom = `${MOBILE_NAV_HEIGHT + barHeight + 8}px`;

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: [mobileBottom, mobileBottom, 5],
        right: [2, 2, 5],
        display: 'block',
        zIndex: 3000,
      }}
    >
      <a target="_blank" rel="noopener noreferrer" href={href} data-cy="feedback">
        <Button type="button" sx={{ display: ['none', 'inherit'] }} variant="primary" icon="update">
          <Text>Report a problem</Text>
        </Button>

        <Button
          type="button"
          sx={{ display: ['inherit', 'none'] }}
          variant="primary"
          icon="update"
          small
        >
          <Text>Problem?</Text>
        </Button>
      </a>
    </Box>
  );
};
