import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { SignUpEmail } from './sign-up.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Sign up',
  ...emailMeta(
    'Asks someone who just signed up to confirm their email address. Sent by Supabase Auth through the `send-email` edge function. Mirrors `SignUpEmail` in `supabase/functions/send-email/_templates/sign-up.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory((settings) => (
  <SignUpEmail
    redirect_to={settings.siteUrl}
    settings={settings}
    token_hash="storybook-token"
    username="jasmine_makes"
  />
));
