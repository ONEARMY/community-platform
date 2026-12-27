export interface PlatformTheme {
  text: any;
  colors: {
    primary: string;
    accent: string;
    accentHover: string;
    white: string;
    black: string;
    blue: string;
    red: string;
    red2: string;
    softblue: string;
    softorange: string;
    highlight: string;
    highlightHover: string;
    grey: string;
    green: string;
    error: string;
    background: string;
    softgrey: string;
    offWhite: string;
    lightgrey: string;
    darkGrey: string;
    subscribed: string;
    betaGreen: string;
    popoverBorder: string;
  };

  fonts: {
    title: string;
    body: string;
    nav: string;
  };

  fontSizes: number[];

  space: number[];
  radii: number[];

  shadows: {
    popover: string;
    bottomNav: string;
  };

  images: {
    avatar: {
      flexShrink: number;
    };
  };

  zIndex: {
    navDropdown: number;
    modalProfile: number;
    header: number;
  };
  breakpoints: string[];
  buttons: any;

  sizes: {
    container: number;
  };
}
