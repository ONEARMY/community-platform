import type { Meta, StoryObj } from '@storybook/react-vite';
import avatarImage from 'src/assets/images/default_member.svg';
import researchImage from 'src/assets/images/default-research-thumbnail.jpg';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../.storybook/emails/EmailPreview';
import { heroImage, userCode } from '../../../.storybook/emails/fixtures';
import { InstantNotificationEmail } from './instant-notification-email';
import { type NotificationEmailContext, notificationEmailDetails } from './notification-email-context';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Instant notification',
  ...emailMeta(
    'Sent when someone comments on content you follow, replies in a thread, or posts an update on research you follow. Mirrors `InstantNotificationEmail` in `src/.server/templates/instant-notification-email.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

const absolute = (url: string) => new URL(url, window.location.href).href;
const author = { id: 1, name: 'Plastic Workshop' };
const actor = { id: 2, name: 'Jasmine', avatar: absolute(avatarImage) };
const parent = {
  author: { ...author, avatar: absolute(avatarImage) },
  body: 'How do you know when the mould is completely filled? We want to upgrade our machine.',
};
const comment = 'Have you tried a finer mesh on the shredder? It stopped the jams for us.';
const library: NotificationEmailContext = {
  kind: 'library',
  action: 'comment',
  title: 'Shredder v5',
  author,
  actor,
  cover: heroImage(),
  body: comment,
  link: '/redirect?id=1&ct=comments',
  subscription: { type: 'projects', id: 1 },
};
const research: NotificationEmailContext = {
  ...library,
  kind: 'research',
  title: 'Brick press research',
  cover: absolute(researchImage),
  update: { title: 'Testing the new mould', number: 3, total: 5 },
  subscription: { type: 'research_updates', id: 3 },
};

function story(context: NotificationEmailContext, recipientId = 1) {
  return emailStory((settings) => (
    <InstantNotificationEmail
      details={notificationEmailDetails(context, recipientId)}
      settings={settings}
      userCode={userCode}
      subscriptionCode="storybook-subscription-code"
    />
  ));
}

export const LibraryReply: Story = story({ ...library, action: 'reply', parent, subscription: { type: 'comments', id: 2 } });
export const LibraryComment: Story = story(library);
export const LibraryCommentFollower: Story = story({ ...library, actor: { ...actor, avatar: undefined }, cover: undefined }, 3);
export const ResearchComment: Story = story(research, 3);
export const ResearchCommentProjectKamp: Story = {
  ...story(research, 3),
  globals: { theme: 'pk' },
};
export const ResearchUpdate: Story = {
  ...story({
    ...research,
    action: 'update',
    link: '/redirect?id=3&ct=research_updates',
    body: 'We pressed 40 bricks with the new mould. Most came out clean.',
    update: { ...research.update!, image: heroImage() },
    subscription: { type: 'research', id: 1 },
  }, 3),
  globals: { theme: 'pk' },
};
export const QuestionReply: Story = story({
  ...library,
  kind: 'question',
  action: 'reply',
  title: 'Have you tried other ways to use woodchips?',
  cover: undefined,
  parent,
  subscription: { type: 'comments', id: 2 },
});
export const NewsComment: Story = story({
  ...library,
  kind: 'news',
  title: 'Version 5 is out',
  posted: '14 Mar',
  subscription: { type: 'news', id: 1 },
});
