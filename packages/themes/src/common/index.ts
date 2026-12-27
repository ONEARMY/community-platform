import { commonStyles } from './commonStyles';

export type Colors = keyof typeof baseTheme.colors;

export const baseTheme = {
  colors: {
    ...commonStyles.colors,
    // Theme-specific colors use CSS variables for dynamic theming
    primary: 'var(--color-primary)',
    accent: 'var(--color-accent)',
    accentHover: 'var(--color-accent-hover)',
  },
  zIndex: {
    navDropdown: 10,
    modalProfile: 900,
    header: 3000,
  },
  text: {
    heading: {
      fontFamily: '"Varela Round", Arial, sans-serif',
      fontSize: 6,
      fontWeight: 'normal',
    },
    small: {
      fontFamily: '"Varela Round", Arial, sans-serif',
      fontSize: 4,
      fontWeight: 'normal',
    },
    quiet: {
      fontFamily: `'Inter', Arial, sans-serif`,
      color: 'grey',
    },
    auxiliary: {
      fontFamily: '"Inter", Helvetica Neue, Arial, sans-serif;',
      fontSize: 1,
      color: commonStyles.colors.grey,
    },
    paragraph: {
      fontFamily: '"Inter", Helvetica Neue, Arial, sans-serif;',
      fontSize: '16px',
      color: commonStyles.colors.grey,
    },
    h2: {
      fontFamily: '"Varela Round", Arial, sans-serif',
      fontSize: 5,
      fontWeight: 'normal',
    },
    h3: {
      fontFamily: '"Varela Round", Arial, sans-serif',
      fontSize: 4,
      fontWeight: 'normal',
    },
  },
  space: commonStyles.space,
  radii: commonStyles.space,
  fonts: commonStyles.fontFamily,
  shadows: {
    popover: '0 8px 28px rgba(0, 0, 0, 0.16)',
    bottomNav: '0 -6px 21px rgba(0, 0, 0, 0.15)',
  },

  images: {
    avatar: {
      flexShrink: 0,
    },
  },

  forms: {
    input: {
      ...commonStyles.input,
      background: commonStyles.colors.background,
      border: '1px solid transparent',
      fontFamily: commonStyles.fontFamily.body,
      fontSize: 1,
    },
    inputOutline: {
      ...commonStyles.input,
      background: 'white',
      border: `2px solid ${commonStyles.colors.black}`,
    },
    error: {
      ...commonStyles.input,
      background: commonStyles.colors.background,
      border: `1px solid ${commonStyles.colors.error}`,
      fontFamily: commonStyles.fontFamily.body,
      fontSize: 1,
    },
    textarea: {
      ...commonStyles.input,
      background: commonStyles.colors.background,
      border: `2px solid transparent`,
      fontFamily: commonStyles.fontFamily.title,
      fontSize: 1,
      padding: 2,
    },
    textareaError: {
      ...commonStyles.input,
      background: commonStyles.colors.background,
      border: `2px solid ${commonStyles.colors.error}`,
      fontFamily: commonStyles.fontFamily.title,
      fontSize: 1,
      padding: 2,
    },
    radio: {
      'input:focus ~ &': {
        backgroundColor: commonStyles.colors.white,
      },
    },
    checkbox: {
      'input:focus ~ &': {
        backgroundColor: commonStyles.colors.white,
      },
    },
  },
  sizes: {
    container: 1280,
  },
  fontSizes: [10, 12, 14, 16, 18, 22, 30, 38, 42, 46, 50, 58, 66, 74],
  cards: {
    primary: {
      background: 'white',
      border: `2px solid ${commonStyles.colors.black}`,
      borderRadius: 1,
      overflow: 'hidden',
    },
    responsive: {
      background: 'white',
      border: ['none', `2px solid ${commonStyles.colors.black}`],
      borderTop: `2px solid ${commonStyles.colors.black}`,
      borderBottom: `2px solid ${commonStyles.colors.black}`,
      borderRadius: [0, 2],
      overflow: 'hidden',
    },
    borderless: {
      background: 'white',
      border: 'none',
      borderRadius: 2,
      overflow: 'hidden',
    },
  },
  breakpoints: ['40em', '52em', '70em'], // standard widths: 512px, 768px, 1024px
};
