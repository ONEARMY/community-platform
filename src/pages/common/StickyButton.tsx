import { Button } from 'oa-components';
import { useState } from 'react';
import { useLocation } from 'react-router';
import { MOBILE_NAV_HEIGHT } from 'src/pages/common/Header/navLayout';
import { FeedbackDialog } from 'src/pages/Feedback/FeedbackDialog';
import { getReportedPage } from 'src/services/problemReports';
import { Box, Text } from 'theme-ui';

const HIDDEN_ON = ['/support', '/admin', '/feedback'];

export const StickyButton = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState('');

  const openDialog = () => {
    setPage(getReportedPage(window.location));
    setIsOpen(true);
  };

  if (HIDDEN_ON.some((path) => location.pathname.startsWith(path))) {
    return null;
  }

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          bottom: [`${MOBILE_NAV_HEIGHT + 8}px`, `${MOBILE_NAV_HEIGHT + 8}px`, 5],
          right: [2, 2, 5],
          display: 'block',
          zIndex: 3000,
        }}
        data-cy="feedback"
      >
        <Button
          type="button"
          sx={{ display: ['none', 'inherit'] }}
          variant="primary"
          icon="update"
          onClick={openDialog}
        >
          <Text>Report a problem</Text>
        </Button>

        <Button
          type="button"
          sx={{ display: ['inherit', 'none'] }}
          variant="primary"
          icon="update"
          small
          onClick={openDialog}
        >
          <Text>Problem?</Text>
        </Button>
      </Box>
      <FeedbackDialog isOpen={isOpen} page={page} onClose={() => setIsOpen(false)} />
    </>
  );
};
