import type { Meta, StoryObj } from '@storybook/react-vite';
import { SiteFooter } from './site-footer';

const meta: Meta<typeof SiteFooter> = {
  title: 'Platform/SiteFooter',
  component: SiteFooter,
  parameters: {
    docs: {
      description: {
        component:
          'The footer at the bottom of most pages. Credits One Army and links to the Terms of Service and Privacy Policy.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof SiteFooter>;

export const Default: Story = {
  args: { siteName: 'Precious Plastic' },
};

export const Desktop: Story = {
  ...Default,
  globals: { viewport: { value: 'desktop' } },
};

export const LongSiteName: Story = {
  args: { siteName: 'Project Kamp Community Platform' },
};

export const Mobile: Story = {
  ...Default,
  globals: { viewport: { value: 'mobile' } },
};
