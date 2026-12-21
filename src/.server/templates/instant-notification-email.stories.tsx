import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../.storybook/emails/EmailPreview';
import {
  commentNotification,
  replyNotification,
  researchUpdateNotification,
  userCode,
} from '../../../.storybook/emails/fixtures';
import { InstantNotificationEmail } from './instant-notification-email';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Instant notification',
  ...emailMeta(
    'Sent straight away when someone comments on content you follow, replies to you, or posts an update on research you follow. It shows the email body when the notification has one, and otherwise quotes what they wrote. Mirrors `InstantNotificationEmail` in `src/.server/templates/instant-notification-email.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Comment: Story = emailStory((settings) => (
  <InstantNotificationEmail
    notification={commentNotification}
    settings={settings}
    userCode={userCode}
  />
));

export const CommentWithoutCustomBody: Story = emailStory((settings) => (
  <InstantNotificationEmail
    notification={{ ...commentNotification, email: { ...commentNotification.email, body: undefined } }}
    settings={settings}
    userCode={userCode}
  />
));

export const Reply: Story = emailStory((settings) => (
  <InstantNotificationEmail notification={replyNotification} settings={settings} userCode={userCode} />
));

export const ReplyWithoutCustomBody: Story = emailStory((settings) => (
  <InstantNotificationEmail
    notification={{ ...replyNotification, email: { ...replyNotification.email, body: undefined } }}
    settings={settings}
    userCode={userCode}
  />
));

export const ResearchUpdate: Story = emailStory((settings) => (
  <InstantNotificationEmail
    notification={researchUpdateNotification}
    settings={settings}
    userCode={userCode}
  />
));
