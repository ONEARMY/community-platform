import { Box, type ThemeUIStyleObject } from 'theme-ui';
import { tableStyles } from './tableStyles';

const richTextStyles: ThemeUIStyleObject = {
  alignSelf: 'stretch',
  fontFamily: 'body',
  lineHeight: 1.5,
  a: {
    textDecoration: 'underline',
    '&:hover': { textDecoration: 'none' },
  },
  p: {
    marginBottom: 2,
  },
  'blockQuote p': {
    marginBottom: 0,
  },
  h2: {
    fontSize: '1.875rem',
    fontWeight: 600,
    letterSpacing: '-0.025em',
    lineHeight: 1.2,
    marginTop: 4,
    marginBottom: 2,
  },
  h3: {
    fontSize: '1.5rem',
    fontWeight: 600,
    letterSpacing: '-0.025em',
    lineHeight: 1.2,
    marginTop: 4,
    marginBottom: 2,
  },
  h4: {
    fontSize: '1.25rem',
    fontWeight: 600,
    letterSpacing: '-0.025em',
    lineHeight: 1.2,
    marginTop: 4,
    marginBottom: 2,
  },
  h5: {
    fontSize: '1.125rem',
    fontWeight: 600,
    letterSpacing: '-0.025em',
    lineHeight: 1.2,
    marginTop: 4,
    marginBottom: 2,
  },
  'ul, ol': {
    marginBottom: 2,
    paddingLeft: 8,
  },
  ul: {
    listStyle: 'disc',
  },
  ol: {
    listStyle: 'decimal',
  },
  li: {
    marginBottom: 0,
    '> p': {
      marginBottom: 0,
    },
  },
  blockQuote: {
    paddingX: 4,
    paddingY: 2,
    margin: 0,
    marginBottom: 4,
    backgroundColor: '#f4f8fd',
    borderLeft: '3px solid #c8d8ec',
  },
  img: {
    borderRadius: 2,
    maxWidth: '100%',
    display: 'block',
    margin: '0 auto',
  },
  figure: {
    margin: 0,
    marginBottom: 4,
  },
  figcaption: {
    fontSize: '0.875rem',
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 1,
  },
  iframe: {
    maxHeight: ['300px', '370px', '420px'],
  },
  ...tableStyles,
};

interface IProps {
  html: string;
  'data-cy'?: string;
}

export function RichTextContent({ html, 'data-cy': dataCy }: IProps) {
  return (
    <Box data-cy={dataCy} sx={richTextStyles}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </Box>
  );
}
