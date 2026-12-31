import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { useStorybookTenant } from '../../../.storybook/tenants';
import { Button } from './button';
import { DownloadAppModal, type DownloadAppModalProps } from './download-app-modal';

const meta: Meta<typeof DownloadAppModal> = {
  title: 'Platform/DownloadAppModal',
  component: DownloadAppModal,
  parameters: {
    docs: {
      description: {
        component:
          'Use DownloadAppModal to show people how to add the platform to their phone as an app. It shows the app icon as it will look on a phone, then the steps for iOS and Android in tabs. Pass the tenant PWA icon as `iconUrl`; without one, the icon is left out. iOS has no install prompt, so people follow the steps in Safari. On Android, pass `onInstall` when the browser offers its install prompt (the `beforeinstallprompt` event): the modal then shows a "Download the app" button. Without it, the Android tab points people to the browser menu. "I downloaded it" fires the confetti, closes the modal and calls `onDone`.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof DownloadAppModal>;

function DownloadAppModalHarness(props: Partial<DownloadAppModalProps>) {
  const [open, setOpen] = useState(true);
  const tenant = useStorybookTenant();
  return (
    <div className="p-8">
      <Button onClick={() => setOpen(true)}>Download the app</Button>
      <DownloadAppModal
        siteName={tenant.name}
        iconUrl={tenant.appIcon}
        onDone={() => {}}
        {...props}
        open={open}
        onOpenChange={setOpen}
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

export const WithoutAppIcon: Story = {
  render: () => <DownloadAppModalHarness iconUrl={undefined} />,
};

export const LongSiteName: Story = {
  render: () => <DownloadAppModalHarness siteName="Fixing Fashion Community Repair Network" />,
};

export const Mobile: Story = {
  ...IOS,
  globals: { viewport: { value: 'mobile' } },
};

export const MobileAndroidWithInstallPrompt: Story = {
  ...AndroidWithInstallPrompt,
  globals: { viewport: { value: 'mobile' } },
};
