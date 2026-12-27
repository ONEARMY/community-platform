import type { MediaFile } from 'oa-shared';
import { Flex } from 'theme-ui';
import { DownloadButton } from '../DownloadButton/DownloadButton';

export interface IProps {
  file: MediaFile;
  isLoggedIn?: boolean;
  handleClick?: () => void;
}

export const DownloadStaticFile = (props: IProps) => {
  const { file, handleClick, isLoggedIn } = props;
  const size = bytesToSize(file.size || 0);

  if (!file) {
    return null;
  }

  return (
    <Flex sx={{ flexDirection: 'column', gap: 1 }}>
      <DownloadButton
        glyph="download-cloud"
        isLoggedIn={isLoggedIn}
        label={`${file.name} (${size})`}
        onClick={() => handleClick && handleClick()}
      />
    </Flex>
  );
};

const bytesToSize = (bytes: number) => {
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  if (bytes === 0) {
    return '0 Bytes';
  }
  const i = Number(Math.floor(Math.log(bytes) / Math.log(1024)));
  return (bytes / Math.pow(1024, i)).toPrecision(3) + ' ' + sizes[i];
};
