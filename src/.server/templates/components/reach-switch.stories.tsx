import type { Meta, StoryObj } from '@storybook/react-vite';
import type { EmailReach } from 'oa-shared';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { ReachSwitch } from './reach-switch';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Components/ReachSwitch',
  ...emailMeta(
    'The news email footer that lets a reader get more or fewer news emails. The current option is shown, not linked. The other two link to the confirm page. A link to all email preferences sits below. Mirrors `ReachSwitch` in `src/.server/templates/components/reach-switch.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

const reachSwitch = (current: EmailReach) =>
  emailStory(
    () => (
      <ReachSwitch
        current={current}
        reachPath={(reach) => `#reach=${reach}`}
        preferencesPath="#preferences"
      />
    ),
    { partial: true },
  );

export const BigUpdates: Story = reachSwitch('important');

export const AllUpdates: Story = reachSwitch('all');

export const NoNewsUpdates: Story = reachSwitch('none');
