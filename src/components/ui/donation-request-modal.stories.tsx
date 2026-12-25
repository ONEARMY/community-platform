import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from './button';
import { DonationRequestModal, type DonationRequestModalProps } from './donation-request-modal';
import image from './fixtures/avatar.svg';

function DonationRequestModalHarness(props: DonationRequestModalProps) {
  const [open, setOpen] = useState(props.open);
  return (
    <div className="p-8">
      <Button onClick={() => setOpen(true)}>Support the author</Button>
      <DonationRequestModal {...props} open={open} onOpenChange={setOpen} />
    </div>
  );
}

const meta: Meta<typeof DonationRequestModal> = {
  title: 'Platform/DonationRequestModal',
  component: DonationRequestModal,
  args: {
    open: true,
    iframeSrc: 'data:text/html,Donation form',
    spaceName: 'Plastic Workshop',
    description:
      'Support this space so they can keep recycling plastic and share more open source information.',
    imageUrl: image,
  },
  render: (args) => <DonationRequestModalHarness {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Use DonationRequestModal when someone chooses to support a space, from its profile or the end of an article. It shows the space beside its donation form. After a download, use DownloadSupportDialog instead.',
      },
      story: { inline: false, height: '640px' },
    },
  },
};
export default meta;

type Story = StoryObj<typeof DonationRequestModal>;

export const Default: Story = {};

export const WithoutImage: Story = {
  args: { imageUrl: undefined },
};

export const WithoutSpaceName: Story = {
  args: { spaceName: undefined },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
