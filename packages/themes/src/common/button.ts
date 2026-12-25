import { commonStyles } from './commonStyles';

const BASE_BUTTON = {
  fontFamily: '"Varela Round", Arial, sans-serif',
  fontSize: 3,
  display: 'inline-flex',
  cursor: 'pointer',
  alignItems: 'center',
  position: 'relative',
  transition: '.2s ease-in-out',
  borderRadius: 1,
  width: 'auto',
  border: '2px solid',
  height: '2.75rem',
};

const { black, white, softblue, red2, betaGreen, blue, grey, background, lightgrey } =
  commonStyles.colors;

export const buttons = {
  primary: {
    ...BASE_BUTTON,
    color: '#000000',
    backgroundColor: 'var(--color-primary)',
    '&:hover': {
      backgroundColor: 'var(--color-primary-hover)',
    },
    '&[disabled], &[aria-disabled="true"]': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
    '&[disabled]:hover, &[aria-disabled="true"]:hover': {
      backgroundColor: 'var(--color-primary)',
    },
  },
  disabled: {
    ...BASE_BUTTON,
    color: black,
    backgroundColor: 'var(--color-primary)',
    opacity: 0.5,
    '&:hover': {
      backgroundColor: 'var(--color-primary-hover)',
    },
  },
  secondary: {
    ...BASE_BUTTON,
    border: '2px solid ' + black,
    color: black,
    backgroundColor: softblue,
    '&:hover': {
      backgroundColor: white,
      cursor: 'pointer',
    },
    '&[disabled], &[aria-disabled="true"]': {
      opacity: 0.5,
    },
    '&[disabled]:hover, &[aria-disabled="true"]:hover': {
      backgroundColor: softblue,
    },
  },
  destructive: {
    ...BASE_BUTTON,
    border: '2px solid ' + black,
    backgroundColor: red2,
    color: black,
    '&:hover': {
      backgroundColor: white,
    },
    '&[disabled], &[aria-disabled="true"]': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
    '&[disabled]:hover, &[aria-disabled="true"]:hover': {
      backgroundColor: red2,
    },
  },
  success: {
    ...BASE_BUTTON,
    border: '2px solid ' + black,
    backgroundColor: betaGreen,
    color: black,
    '&:hover': {
      filter: 'brightness(90%)',
    },
    '&[disabled], &[aria-disabled="true"]': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
    '&[disabled]:hover, &[aria-disabled="true"]:hover': {
      backgroundColor: betaGreen,
    },
  },
  info: {
    ...BASE_BUTTON,
    border: '2px solid ' + black,
    backgroundColor: blue,
    color: black,
    '&:hover': {
      filter: 'brightness(90%)',
    },
    '&[disabled], &[aria-disabled="true"]': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
    '&[disabled]:hover, &[aria-disabled="true"]:hover': {
      backgroundColor: blue,
    },
  },
  outline: {
    ...BASE_BUTTON,
    border: '2px solid ' + black,
    color: black,
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: softblue,
    },
    '&:disabled, &[aria-disabled="true"]': {
      color: 'lightgrey',
      cursor: 'not-allowed',
      borderColor: lightgrey,
      backgroundColor: 'transparent',
    },
  },
  quiet: {
    ...BASE_BUTTON,
    border: '2px dashed ' + grey,
    color: grey,
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: background,
    },
    fontSize: 1,
  },
  imageInput: {
    border: '2px dashed #e0e0e0',
    color: '#e0e0e0',
    backgroundColor: 'transparent',
  },
  subtle: {
    ...BASE_BUTTON,
    borderWidth: 0,
    color: black,
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: softblue,
    },
    '&[disabled], &[aria-disabled="true"]': {
      opacity: 0.5,
    },
    '&[disabled]:hover, &[aria-disabled="true"]:hover': {
      backgroundColor: softblue,
    },
  },
};

export type ButtonVariants = 'primary' | 'secondary' | 'outline' | 'disabled' | 'subtle';
