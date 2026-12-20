import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { EmailChangeNewEmail } from './email-change-new.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Email change',
  ...emailMeta(
    'Sent to the new address when someone changes their email, to confirm the change. Sent by Supabase Auth through the `send-email` edge function. Mirrors `EmailChangeNewEmail` in `supabase/functions/send-email/_templates/email-change-new.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

const supabaseUrl = 'https://project.supabase.co';

export const Default: Story = emailStory((settings) => (
  <EmailChangeNewEmail
    email_action_type="email_change"
    newEmail="jasmine.new@example.org"
    redirect_to={settings.siteUrl}
    settings={settings}
    supabaseUrl={supabaseUrl}
    token_hash="storybook-token"
    username="jasmine_makes"
  />
));
