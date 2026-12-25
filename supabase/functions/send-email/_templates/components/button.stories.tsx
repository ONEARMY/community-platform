import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../../.storybook/emails/EmailPreview';
import { Button } from './button.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Components/Button',
  ...emailMeta(
    'A centred link styled as a button, for the one action in an auth email. Mirrors `Button` in `supabase/functions/send-email/_templates/components/button.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  (settings) => (
    <Button href={settings.siteUrl}>Confirm your email address</Button>
  ),
  { partial: true },
);
