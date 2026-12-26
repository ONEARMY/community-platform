import { faker } from '@faker-js/faker';
import type { Preview } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { createRoutesStub } from 'react-router';
import '../src/styles/ui-globals.css';
import {
  defaultTenantId,
  getTenantVariables,
  StorybookTenantContext,
  scopedTenantTokens,
  TenantVariables,
  tenantIds,
  tenants,
  tenantToolbarItems,
  toTenantId,
} from './tenants';

const FAKER_SEED = 2026;

faker.seed(FAKER_SEED);

const ALL_TENANTS = 'all';

function AllTenants({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-6">
      {tenantIds.map((id) => (
        <section
          key={id}
          data-tenant={id}
          className="flex min-w-0 flex-col gap-3"
          style={{ ...getTenantVariables(id), ...scopedTenantTokens } as CSSProperties}
        >
          <h2 className="text-sm font-bold text-muted-foreground">{tenants[id].name}</h2>
          <StorybookTenantContext.Provider value={id}>{children}</StorybookTenantContext.Provider>
        </section>
      ))}
    </div>
  );
}

const preview: Preview = {
  tags: ['autodocs'],
  beforeEach: () => {
    faker.seed(FAKER_SEED);
  },
  parameters: {
    options: {
      storySort: {
        order: [
          'Home',
          'Foundations',
          [
            'Design guidance',
            'Colour',
            'Typography',
            'Spacing',
            'Radii',
            'Icons',
            'Brand art',
            'Tone of voice',
          ],
          'Primitives',
          'Forms',
          'Feedback',
          'Overlays',
          'Navigation',
          'Platform',
          'Patterns',
          ['Introduction'],
          'Layouts',
          ['Introduction'],
          'Emails',
          ['Writing emails', 'App', ['Components'], 'Auth', ['Components']],
        ],
      },
    },
    a11y: {
      test: 'todo',
    },
    viewport: {
      options: {
        mobile: {
          name: 'Mobile (375px)',
          styles: { width: '375px', height: '812px' },
          type: 'mobile',
        },
        'desktop-nav': {
          name: 'Desktop nav breakpoint (832px)',
          styles: { width: '832px', height: '900px' },
          type: 'tablet',
        },
        desktop: {
          name: 'Desktop (1280px)',
          styles: { width: '1280px', height: '900px' },
          type: 'desktop',
        },
      },
    },
    actions: { argTypesRegex: '^on[A-Z].*' },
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
        items: [...tenantToolbarItems, { value: ALL_TENANTS, title: 'All tenants' }],
      },
    },
  },
  decorators: [
    (Story, context) => {
      const showAllTenants = context.globals.theme === ALL_TENANTS;
      const tenantId = toTenantId(context.globals.theme);

      const RouterStub = createRoutesStub([
        {
          path: '/',
          Component: () => (
            <>
              <TenantVariables tenantId={tenantId} />
              {showAllTenants ? (
                <AllTenants>
                  <Story />
                </AllTenants>
              ) : (
                <StorybookTenantContext.Provider value={tenantId}>
                  <Story />
                </StorybookTenantContext.Provider>
              )}
            </>
          ),
        },
      ]);

      return <RouterStub />;
    },
  ],
};

export default preview;
