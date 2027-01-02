import { baseTheme } from './common';
import { commonStyles } from './common/commonStyles';

import type { PlatformTheme } from './types';

// Export single theme that uses CSS variables for dynamic theming
export const theme: PlatformTheme = {
  ...baseTheme,
};

export type { Colors } from './common';
export { GlobalFonts } from './fonts';
export type { PlatformTheme } from './types';
// Keep commonStyles export for backward compatibility
export { commonStyles };
