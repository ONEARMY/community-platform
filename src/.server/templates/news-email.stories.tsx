import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../.storybook/emails/EmailPreview';
import { newsNotification, newsTags, userCode } from '../../../.storybook/emails/fixtures';
import { NewsEmail } from './news-email';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/News',
  ...emailMeta(
    'Sent to badge holders and staff when a news post is published with reach "important" or "all". The preview version goes to whoever is writing the post, from the news form, and warns that links may not work yet. Mirrors `NewsEmail` in `src/.server/templates/news-email.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory((settings) => (
  <NewsEmail notification={newsNotification()} settings={settings} userCode={userCode} />
));

export const Preview: Story = emailStory((settings) => (
  <NewsEmail notification={newsNotification()} settings={settings} userCode={userCode} isPreview />
));

export const WithTags: Story = emailStory((settings) => (
  <NewsEmail
    notification={{ ...newsNotification(), tags: newsTags }}
    settings={settings}
    userCode={userCode}
  />
));
