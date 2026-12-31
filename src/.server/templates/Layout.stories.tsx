import type { Meta, StoryObj } from '@storybook/react-vite';
import { Section, Text } from 'react-email';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../.storybook/emails/EmailPreview';
import { userCode } from '../../../.storybook/emails/fixtures';
import { Layout } from './Layout';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Components/Layout',
  ...emailMeta(
    'The shell every app email except the message email sits in: the logo linking to the platform, a white card for the content, and a footer. The footer changes with `emailType`. Notification emails get an unsubscribe link, which uses `userCode` for one-click unsubscribe when there is one. Service and moderation emails say they are service emails. Mirrors `Layout` in `src/.server/templates/Layout.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

const content = (
  <Section style={{ padding: '20px' }}>
    <Text>Email content goes here.</Text>
  </Section>
);

export const Service: Story = emailStory((settings) => (
  <Layout emailType="service" preview="A service email" settings={settings}>
    {content}
  </Layout>
));

export const Moderation: Story = emailStory((settings) => (
  <Layout emailType="moderation" preview="A moderation email" settings={settings}>
    {content}
  </Layout>
));

export const Notification: Story = emailStory((settings) => (
  <Layout
    emailType="notification"
    preview="A notification email"
    settings={settings}
    userCode={userCode}
  >
    {content}
  </Layout>
));


export const NotificationWithoutFeedback: Story = emailStory((settings) => (
  <Layout emailType="notification" preview="A notification email" settings={settings} userCode={userCode} showFeedback={false}>
    {content}
  </Layout>
));
