import type { ThemeUIStyleObject } from 'theme-ui';
import informationIcon from '@/components/ui/icons/information.svg';
import warningIcon from '@/components/ui/icons/nav-care.svg';
import newTabIcon from '@/components/ui/icons/new-tab.svg';
import { tableStyles } from './tableStyles';

const BODY_FONT = '"Inter", Arial, sans-serif';
const HEADING_FONT = '"Varela Round", Arial, sans-serif';
const CODE_FONT = 'ui-monospace, Menlo, Consolas, monospace';
const CODE_BORDER = '1px solid #cfd4d6';

const headingStyles = {
  fontFamily: HEADING_FONT,
  fontWeight: 400,
  marginBottom: '10px',
  overflowWrap: 'break-word',
} as const;

const iconMask = (icon: string, size: string) => ({
  content: '""',
  backgroundColor: 'currentColor',
  mask: `url("${icon}") center / ${size} no-repeat`,
});

export const richTextStyles = {
  alignSelf: 'stretch',
  fontFamily: BODY_FONT,
  lineHeight: 1.5,
  'a:not(.heading-link)': {
    color: 'var(--link)',
    textDecoration: 'underline',
    '&:hover': { textDecoration: 'none' },
  },
  'a[target="_blank"]::after': {
    ...iconMask(newTabIcon, 'contain'),
    display: 'inline-block',
    width: '0.875em',
    height: '0.875em',
    marginLeft: '3px',
    verticalAlign: '-1px',
  },
  p: {
    marginBottom: '10px',
  },
  h2: { ...headingStyles, fontSize: '1.75rem', lineHeight: 1.2, marginTop: '40px' },
  h3: { ...headingStyles, fontSize: '1.5rem', lineHeight: 1.25, marginTop: '30px' },
  h4: {
    ...headingStyles,
    fontSize: '1.25rem',
    lineHeight: 1.3,
    marginTop: '25px',
    marginBottom: '5px',
  },
  h5: {
    ...headingStyles,
    fontSize: '1.125rem',
    lineHeight: 1.3,
    marginTop: '25px',
    marginBottom: '5px',
  },
  strong: {
    fontWeight: 600,
  },
  ':is(h2, h3, h4, h5) strong': {
    fontWeight: 'inherit',
  },
  'ul, ol': {
    marginBottom: '20px',
    paddingLeft: '30px',
  },
  ul: {
    listStyle: 'disc',
  },
  ol: {
    listStyle: 'decimal',
  },
  'li + li': {
    marginTop: '5px',
  },
  'li > p': {
    marginBottom: 0,
  },
  'li > ul, li > ol': {
    marginTop: '5px',
    marginBottom: 0,
  },
  blockquote: {
    margin: 0,
    marginBottom: '20px',
    paddingX: '20px',
    paddingY: '5px',
    borderLeft: '4px solid var(--outline)',
  },
  'blockquote p': {
    marginBottom: '5px',
  },
  '[data-callout]': {
    display: 'grid',
    gridTemplateColumns: '28px minmax(0, 1fr)',
    columnGap: '15px',
    marginBottom: '20px',
    paddingX: '20px',
    paddingY: '15px',
    border: '2px solid var(--outline)',
    borderRadius: '15px',
    '&::before': {
      gridRow: 'span 2',
      width: '28px',
      height: '28px',
    },
  },
  '[data-callout="tip"]': {
    backgroundColor: 'var(--softblue)',
    '&::before': iconMask(informationIcon, 'contain'),
  },
  '[data-callout="warning"]': {
    backgroundColor: 'var(--softorange)',
    '&::before': iconMask(warningIcon, '38px'),
  },
  '[data-callout-label]': {
    marginBottom: '3px',
    fontFamily: HEADING_FONT,
    fontSize: '1.125rem',
  },
  '[data-callout-content] p': {
    marginBottom: '5px',
  },
  'blockquote > :last-child, [data-callout-content] > :last-child': {
    marginBottom: 0,
  },
  code: {
    padding: '2px 6px',
    backgroundColor: 'white',
    border: CODE_BORDER,
    borderRadius: '5px',
    fontFamily: CODE_FONT,
    fontSize: '0.875rem',
    overflowWrap: 'break-word',
  },
  pre: {
    marginBottom: '20px',
    paddingX: '20px',
    paddingY: '15px',
    overflowX: 'auto',
    backgroundColor: 'white',
    border: CODE_BORDER,
    borderRadius: '10px',
    lineHeight: 1.6,
  },
  'pre code': {
    padding: 0,
    border: 0,
    fontSize: '0.9375rem',
    overflowWrap: 'normal',
  },
  hr: {
    marginY: '25px',
    border: 0,
    borderTop: '2px solid #cfd4d6',
  },
  img: {
    borderRadius: '10px',
    maxWidth: '100%',
  },
  ...tableStyles,
} satisfies ThemeUIStyleObject;
