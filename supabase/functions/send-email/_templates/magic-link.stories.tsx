import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { MagicLinkEmail } from './magic-link.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Magic link',
  ...emailMeta(
    'Sends a link that logs someone in without a password. Sent by Supabase Auth through the `send-email` edge function. Mirrors `MagicLinkEmail` in `supabase/functions/send-email/_templates/magic-link.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

const supabaseUrl = 'https://project.supabase.co';

export const Default: Story = emailStory((settings) => (
  <MagicLinkEmail
    email_action_type="magiclink"
    newEmail=""
    redirect_to={settings.siteUrl}
    settings={settings}
    supabaseUrl={supabaseUrl}
    token_hash="storybook-token"
    username="jasmine_makes"
  />
));
