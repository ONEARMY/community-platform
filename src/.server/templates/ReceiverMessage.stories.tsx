import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../.storybook/emails/EmailPreview';
import ReceiverMessage from './ReceiverMessage';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Message',
  ...emailMeta(
    'Sent when a member messages another member through their profile. The reader replies to the sender directly by email. Unlike the other app emails it does not use `Layout`, and it takes `MessageSettings` rather than `TenantSettings`. When the sender has no username, their name is shown without a link. Mirrors `ReceiverMessage` in `src/.server/templates/ReceiverMessage.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

const message = {
  messengerEmailAddress: 'jasmine@example.org',
  messengerName: 'Jasmine',
  receiverName: 'Alex',
  text: 'Hi Alex, could I visit your workspace next week to see the shredder?',
};

export const WithUsername: Story = emailStory((settings) => (
  <ReceiverMessage {...message} messengerUsername="jasmine_makes" settings={settings} />
));

export const WithoutUsername: Story = emailStory((settings) => (
  <ReceiverMessage {...message} messengerUsername={null} settings={settings} />
));
