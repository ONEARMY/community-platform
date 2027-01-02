import type { MediaFile } from 'oa-shared';
import { bytesToSize } from 'oa-shared';
import { Link } from 'react-router';
import { Flex, IconButton, Text } from 'theme-ui';
import CloseIcon from '@/components/ui/icons/close.svg?react';
import DownloadIcon from '@/components/ui/icons/download.svg?react';

type FileDisplayProps = {
  file: MediaFile;
  onRemove: () => void;
};

export const FileDisplay = ({ file, onRemove }: FileDisplayProps) => {
  return (
    <Flex
      key={file.id}
      sx={{
        alignItems: 'center',
        gap: 2,
        background: 'background',
        borderRadius: 6,
        padding: 1,
      }}
    >
      <DownloadIcon aria-hidden="true" className="ml-1 size-6 shrink-0" />
      <Text
        sx={{
          flex: 1,
          fontSize: 1,
          textOverflow: 'ellipsis',
          overflow: 'hidden',
        }}
      >
        {file.url ? (
          <Link to={file.url} target="_blank">
            {file.name}
          </Link>
        ) : (
          file.name
        )}
      </Text>

      {file.size && <Text sx={{ fontSize: 1 }}>{bytesToSize(file.size)}</Text>}

      <IconButton
        onClick={onRemove}
        data-testid="remove-file"
        data-cy="remove-file"
        type="button"
        sx={{ ':hover': { cursor: 'pointer' } }}
      >
        <CloseIcon aria-hidden="true" className="size-4" />
      </IconButton>
    </Flex>
  );
};
