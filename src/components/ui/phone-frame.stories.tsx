import type { Meta, StoryObj } from '@storybook/react-vite';
import { useStorybookTenant } from '../../../.storybook/tenants';
import { AppIcon } from './app-icon';
import { PhoneFrame } from './phone-frame';

const meta: Meta<typeof PhoneFrame> = {
  title: 'Platform/PhoneFrame',
  component: PhoneFrame,
  parameters: {
    docs: {
      description: {
        component:
          'Use PhoneFrame to show something as it looks on a phone. It draws the top of a phone in our thick black line, with the camera and a screen in a soft tint of the platform colour. It is cut off at the bottom, so it stays small: let the box around it hide the rest. Keep it for moments about the phone itself, such as getting the app. Put AppIcons in it for a home screen.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof PhoneFrame>;

function HomeScreen() {
  const tenant = useStorybookTenant();
  return (
    <div className="grid w-full grid-cols-3 justify-items-center gap-y-3">
      <AppIcon />
      <AppIcon src={tenant.appIcon} name={tenant.name} />
      <AppIcon />
      <AppIcon />
      <AppIcon />
      <AppIcon />
    </div>
  );
}

export const Default: Story = {
  render: () => (
    <PhoneFrame>
      <HomeScreen />
    </PhoneFrame>
  ),
};

export const Empty: Story = {
  render: () => <PhoneFrame />,
};
