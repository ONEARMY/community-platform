import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from './button';
import { DownloadAppModal, type DownloadAppModalProps } from './download-app-modal';

const meta: Meta<typeof DownloadAppModal> = {
  title: 'Platform/DownloadAppModal',
  component: DownloadAppModal,
  parameters: {
    docs: {
      description: {
        component:
          'Use DownloadAppModal to show people how to add the platform to their phone as an app. It shows the steps for iOS and Android in tabs. iOS has no install prompt, so people follow the steps in Safari. On Android, pass `onInstall` when the browser offers its install prompt (the `beforeinstallprompt` event): the modal then shows a "Download the app" button. Without it, the Android tab points people to the browser menu.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof DownloadAppModal>;

function DownloadAppModalHarness(props: Partial<DownloadAppModalProps>) {
  const [open, setOpen] = useState(true);
  return (
    <div className="p-8">
      <Button onClick={() => setOpen(true)}>Download the app</Button>
      <DownloadAppModal
        {...props}
        open={open}
        onOpenChange={setOpen}
        onDone={() => setOpen(false)}
      />
    </div>
  );
}

export const IOS: Story = {
  render: () => <DownloadAppModalHarness />,
};

export const Android: Story = {
  render: () => <DownloadAppModalHarness defaultPlatform="android" />,
};

export const AndroidWithInstallPrompt: Story = {
  render: () => <DownloadAppModalHarness defaultPlatform="android" onInstall={() => {}} />,
};

export const Mobile: Story = {
  ...IOS,
  globals: { viewport: { value: 'mobile' } },
};

export const MobileAndroidWithInstallPrompt: Story = {
  ...AndroidWithInstallPrompt,
  globals: { viewport: { value: 'mobile' } },
};
