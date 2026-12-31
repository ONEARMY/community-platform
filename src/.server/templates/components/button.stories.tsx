import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { Button } from './button';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Components/Button',
  ...emailMeta(
    'A centred link styled as a button, for the main action in an app email. Pass `customStyle` to change its colour or size. Mirrors `Button` in `src/.server/templates/components/button.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  (settings) => <Button href={settings.siteUrl}>See the full discussion →</Button>,
  { partial: true },
);

export const CustomStyle: Story = emailStory(
  (settings) => (
    <Button
      customStyle={{ backgroundColor: '#fee77b', fontSize: '16px', padding: '14px 26px' }}
      href={settings.siteUrl}
    >
      Update your profile →
    </Button>
  ),
  { partial: true },
);
