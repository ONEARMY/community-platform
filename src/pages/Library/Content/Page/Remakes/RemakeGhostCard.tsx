import { Box, Text } from 'theme-ui';
import AddIcon from '@/components/ui/icons/add.svg?react';
import { REMAKE_IMAGE_ASPECT_RATIO } from './constants';

interface IProps {
  onUploadClick: () => void;
}

export const RemakeGhostCard = ({ onUploadClick }: IProps) => {
  return (
    <Box
      as="button"
      data-cy="remake-ghost-card"
      onClick={onUploadClick}
      sx={{
        aspectRatio: REMAKE_IMAGE_ASPECT_RATIO,
        alignSelf: 'start',
        width: '100%',
        padding: 0,
        backgroundColor: 'background',
        border: '2px solid transparent',
        borderRadius: 1,
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        '&:hover': {
          borderColor: 'blue',
        },
      }}
    >
      <AddIcon aria-hidden="true" className="size-13 text-muted-foreground" />
      <Text as="span" sx={{ fontFamily: 'body', fontSize: 2 }}>
        Share your remake
      </Text>
    </Box>
  );
};
