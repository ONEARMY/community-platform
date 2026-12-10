import { Global } from '@emotion/react';
import type { Preview } from '@storybook/react-vite';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { createRoutesStub } from 'react-router';
import {
  defaultTenantId,
  TenantVariables,
  tenantToolbarItems,
  toTenantId,
} from '../../../.storybook/tenants';
import { GlobalStyles } from '../src/GlobalStyles/GlobalStyles';

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    options: {
      storySort: {
        order: ['Welcome'],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Platform Theme',
      defaultValue: defaultTenantId,
      toolbar: {
        icon: 'paintbrush',
        items: tenantToolbarItems,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const tenantId = toTenantId(context.globals.theme);

      const RouterStub = createRoutesStub([
        {
          path: '/',
          Component: () => (
            <>
              <TenantVariables tenantId={tenantId} />
              <Global styles={GlobalStyles} />
              <ThemeProvider theme={theme}>
                <Story />
              </ThemeProvider>
            </>
          ),
        },
      ]);

      return <RouterStub />;
    },
  ],
};

export default preview;
