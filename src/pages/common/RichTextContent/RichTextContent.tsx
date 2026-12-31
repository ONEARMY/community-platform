import { Box, type ThemeUIStyleObject } from 'theme-ui';
import { richTextStyles } from './richTextStyles';

const contentStyles: ThemeUIStyleObject = {
  ...richTextStyles,
  img: {
    ...richTextStyles.img,
    display: 'block',
    margin: '0 auto',
  },
  figure: {
    margin: 0,
    marginBottom: '20px',
  },
  iframe: {
    maxHeight: ['300px', '370px', '420px'],
  },
};

interface IProps {
  html: string;
  'data-cy'?: string;
}

export function RichTextContent({ html, 'data-cy': dataCy }: IProps) {
  return (
    <Box data-cy={dataCy} sx={contentStyles}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </Box>
  );
}
