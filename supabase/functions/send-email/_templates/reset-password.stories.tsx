import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { ResetPasswordEmail } from './reset-password.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Reset password',
  ...emailMeta(
    'Sends a link to reset a forgotten password. Sent by Supabase Auth through the `send-email` edge function. Mirrors `ResetPasswordEmail` in `supabase/functions/send-email/_templates/reset-password.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory((settings) => (
  <ResetPasswordEmail
    redirect_to={`${settings.siteUrl}/reset-password`}
    settings={settings}
    token_hash="storybook-token"
    username="jasmine_makes"
  />
));
