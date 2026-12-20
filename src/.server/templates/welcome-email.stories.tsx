import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../.storybook/emails/EmailPreview';
import { tiptapContent } from '../../../.storybook/emails/fixtures';
import { WelcomeEmail } from './welcome-email';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Welcome',
  ...emailMeta(
    'Sent to new paying members after their first membership payment. Admins write the body at `/admin/settings/welcome-email`, so this shows sample content. Mirrors `WelcomeEmail` in `src/.server/templates/welcome-email.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory((settings) => (
  <WelcomeEmail content={tiptapContent} preview="Welcome to the community" settings={settings} />
));
