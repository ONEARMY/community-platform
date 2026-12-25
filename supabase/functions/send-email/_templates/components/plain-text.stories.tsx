import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../../.storybook/emails/EmailPreview';
import { PlainText } from './plain-text.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Components/PlainText',
  ...emailMeta(
    'Body text in an auth email. Line breaks in the text are kept. Mirrors `PlainText` in `supabase/functions/send-email/_templates/components/plain-text.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  () => (
    <PlainText>
      {'If you did not request this email, there is nothing to worry about.\nYou can safely ignore this.'}
    </PlainText>
  ),
  { partial: true },
);
