import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CoreDetails } from 'oa-shared';
import { ActivePanel } from 'src/pages/Admin/Audience/ActivePanel';
import {
  activeDetails,
  activeDetailsSingleProfileType,
  casualDetails,
  coreDetails,
  membersDetails,
} from 'src/pages/Admin/Audience/audience.fixtures';
import { CasualPanel } from 'src/pages/Admin/Audience/CasualPanel';
import { CorePanel } from 'src/pages/Admin/Audience/CorePanel';
import { MembersPanel } from 'src/pages/Admin/Audience/MembersPanel';

const DAY_MS = 24 * 60 * 60 * 1000;
const DAYS_SINCE_ACTIVE = [430, 157, 14, 4, 1, 0, 0, 0];

const coreDetailsFromToday: CoreDetails = {
  ...coreDetails,
  accounts: coreDetails.accounts.map((account, index) => ({
    ...account,
    last_active: new Date(Date.now() - DAYS_SINCE_ACTIVE[index] * DAY_MS).toISOString(),
  })),
};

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
          'Shows who is inside a segment on Users › Audience, so community managers know who to reach out to. It sits under the segment rule when a segment tile is chosen. Messaging figures are hidden when the community has messaging turned off. Renders `ActivePanel`, `CasualPanel`, `CorePanel` and `MembersPanel` from `src/pages/Admin/Audience` with the fixtures in `audience.fixtures.ts`.',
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

export const Active: Story = {
  render: () => <ActivePanel details={activeDetails} hasMessaging hasProfileTypes />,
};

export const ActiveOneProfileType: Story = {
  render: () => (
    <ActivePanel details={activeDetailsSingleProfileType} hasMessaging hasProfileTypes={false} />
  ),
};

export const ActiveNoMessaging: Story = {
  render: () => <ActivePanel details={activeDetails} hasMessaging={false} hasProfileTypes />,
};

export const ActiveMobile: Story = {
  ...Active,
  globals: { viewport: { value: 'mobile' } },
};

export const Members: Story = {
  render: () => <MembersPanel details={membersDetails} hasMessaging />,
};

export const MembersNoMessaging: Story = {
  render: () => <MembersPanel details={membersDetails} hasMessaging={false} />,
};

export const MembersMobile: Story = {
  ...Members,
  globals: { viewport: { value: 'mobile' } },
};

export const Core: Story = {
  render: () => <CorePanel details={coreDetailsFromToday} />,
};

export const CoreMobile: Story = {
  ...Core,
  globals: { viewport: { value: 'mobile' } },
};
