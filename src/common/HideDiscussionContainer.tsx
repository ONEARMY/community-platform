import { Button } from 'oa-components';
import React, { useMemo, useState } from 'react';
import { discussionLabels } from 'src/common/labels';
import { Box } from 'theme-ui';

interface IProps {
  commentCount: number;
  children: React.ReactNode | React.ReactNode[];
  showComments?: boolean;
}

export const HideDiscussionContainer = ({ children, commentCount, showComments }: IProps) => {
  const [viewComments, setViewComments] = useState(() => showComments || false);

  const buttonText = useMemo(() => {
    if (!viewComments) {
      switch (commentCount) {
        case 0:
          return discussionLabels.start;
        case 1:
          return discussionLabels.viewOne;
        default:
          return discussionLabels.viewMany(commentCount);
      }
    }

    return discussionLabels.collapse;
  }, [viewComments]);

  return (
    <Box
      sx={{
        backgroundColor: viewComments ? 'softblue' : 'inherit',
        borderTop: '2px solid #111',
        padding: 2,
        transition: 'background-color 120ms ease-out',
      }}
    >
      <Button
        type="button"
        variant="subtle"
        sx={{
          fontSize: '14px',
          width: '100%',
          textAlign: 'center',
          display: 'block',
          marginBottom: viewComments ? 2 : 0,
          '&:hover': { bg: '#ececec' },
        }}
        onClick={() => setViewComments((prev) => !prev)}
        backgroundColor={viewComments ? '#c2daf0' : 'softblue'}
        className={viewComments ? 'viewComments' : ''}
        data-cy="HideDiscussionContainer:button"
      >
        {buttonText}
      </Button>
      {viewComments && children}
    </Box>
  );
};
