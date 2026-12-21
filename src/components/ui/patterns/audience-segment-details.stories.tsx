import type { Meta, StoryObj } from '@storybook/react-vite';
import { casualDetails } from 'src/pages/Admin/Audience/audience.fixtures';
import { CasualPanel } from 'src/pages/Admin/Audience/CasualPanel';

const meta = {
  title: 'Patterns/AudienceSegmentDetails',
  component: CasualPanel,
  args: { details: casualDetails, hasMessaging: true },
  decorators: [
    (Story) => (
      <div className="rounded-lg bg-softblue p-4">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Shows who is inside a segment on Users › Audience, so community managers know who to reach out to. It sits under the segment rule when a segment tile is chosen. Messaging figures are hidden when the community has messaging turned off. Renders `CasualPanel` from `src/pages/Admin/Audience` with the fixtures in `audience.fixtures.ts`.',
      },
    },
  },
} satisfies Meta<typeof CasualPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Casual: Story = {};

export const CasualNoMessaging: Story = {
  args: { hasMessaging: false },
};

export const CasualMobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
