import type { Meta, StoryObj } from '@storybook/react-vite';
import { DownloadButton, DownloadLink } from './download-button';

const meta: Meta<typeof DownloadLink> = {
  title: 'Platform/DownloadButton',
  component: DownloadLink,
  args: { href: '#', children: 'sheetpress-plans.zip (82.1 MB)' },
  parameters: {
    docs: {
      description: {
        component:
          'Use DownloadLink for a file people can download from a project or research update. Selecting it starts the download. Set `isExternal` when the files live on another website, so they open in a new tab. Use DownloadButton when people need to log in first. For any other action, use Button.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof DownloadLink>;

export const File: Story = {};

export const External: Story = {
  args: { isExternal: true, children: 'Download files' },
};

export const LongName: Story = {
  args: { children: 'Sheetpress_System_1.5m-20260306T110210Z-3-001-final-version.zip (82.1 MB)' },
};

export const LoggedOut: Story = {
  render: () => <DownloadButton>Download files</DownloadButton>,
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <DownloadLink href="#">sheetpress-plans.zip (82.1 MB)</DownloadLink>
      <DownloadLink href="#" isExternal>
        Download files
      </DownloadLink>
      <DownloadButton>Download files</DownloadButton>
    </div>
  ),
};

export const Mobile: Story = {
  ...AllVariants,
  globals: { viewport: { value: 'mobile' } },
};
