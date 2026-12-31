import type { Meta, StoryObj } from '@storybook/react-vite';
import { useStorybookTenant } from '../../../.storybook/tenants';
import { AppIcon } from './app-icon';
import { PhoneFrame } from './phone-frame';

const meta: Meta<typeof AppIcon> = {
  title: 'Platform/AppIcon',
  component: AppIcon,
  parameters: {
    docs: {
      description: {
        component:
          'Use AppIcon to show an app as it sits on a phone home screen: the platform app icon with its name under it. Pass the tenant PWA icon as `src`. Without `src` it draws a blank app, to fill out a home screen around the real one. Put it in a PhoneFrame, so people see it as an app on their phone.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof AppIcon>;

function TenantAppIcon({ name }: { name?: string }) {
  const tenant = useStorybookTenant();
  return <AppIcon src={tenant.appIcon} name={name ?? tenant.name} />;
}

export const Default: Story = {
  render: () => <TenantAppIcon />,
};

export const Blank: Story = {
  render: () => <AppIcon />,
};

export const LongName: Story = {
  render: () => <TenantAppIcon name="Fixing Fashion Community Repair Network" />,
};

export const OnAHomeScreen: Story = {
  render: () => (
    <PhoneFrame>
      <div className="grid w-full grid-cols-3 justify-items-center gap-y-3">
        <AppIcon />
        <TenantAppIcon />
        <AppIcon />
        <AppIcon />
        <AppIcon />
        <AppIcon />
      </div>
    </PhoneFrame>
  ),
};
