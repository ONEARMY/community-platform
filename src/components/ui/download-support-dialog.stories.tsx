import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { DownloadLink } from './download-button';
import { DownloadSupportDialog, type DownloadSupportDialogProps } from './download-support-dialog';

const DESCRIPTION =
  'All content is free. Help us keep this library running and accessible for everyone in the world. Any amount makes a huge difference.';

function DownloadSupportDialogHarness(props: DownloadSupportDialogProps) {
  const [open, setOpen] = useState(props.open);
  return (
    <div className="p-8">
      <DownloadLink href="#" onClick={() => setOpen(true)}>
        sheetpress-plans.zip (82.1 MB)
      </DownloadLink>
      <DownloadSupportDialog {...props} open={open} onOpenChange={setOpen} />
    </div>
  );
}

const meta: Meta<typeof DownloadSupportDialog> = {
  title: 'Platform/DownloadSupportDialog',
  component: DownloadSupportDialog,
  args: { open: true, description: DESCRIPTION, memberUrl: '/support' },
  render: (args) => <DownloadSupportDialogHarness {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Use DownloadSupportDialog after a download starts, to ask people who are not members for support. With `donationUrl`, the button swaps the message for the donation form. Otherwise it links to `memberUrl`. Do not show it to members. To ask for a donation at any other time, use DonationRequestModal.',
      },
      story: { inline: false, height: '560px' },
    },
  },
};
export default meta;

type Story = StoryObj<typeof DownloadSupportDialog>;

export const BecomeAMember: Story = {};

export const DonateToCreator: Story = {
  args: { donationUrl: 'data:text/html,Donation form' },
};

export const WithoutDescription: Story = {
  args: { description: undefined },
};

export const LongDescription: Story = {
  args: { description: `${DESCRIPTION} ${DESCRIPTION} ${DESCRIPTION}` },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};

export const MobileDonateToCreator: Story = {
  ...DonateToCreator,
  globals: { viewport: { value: 'mobile' } },
};
