import type { Meta, StoryObj } from '@storybook/react-vite';
import type { NotificationDisplay } from 'oa-shared';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { ModerationEmail } from './moderation-email.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Moderation',
  ...emailMeta(
    'Tells an author that a moderator has looked at their content. When the moderator asks for changes, their note is quoted and the button says "Update it now". Otherwise the button says "See it live". The `send-email` edge function sends it for the `moderation_notification` type, but nothing in this repo calls the function with that type. Organisation applications use the Organisation application email instead. Mirrors `ModerationEmail` in `supabase/functions/send-email/_templates/moderation-email.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

const notification = {
  title: 'has requested changes on Shredder v5',
  triggeredBy: 'precious-plastic',
  link: 'library/shredder-v5/edit',
} as unknown as NotificationDisplay;

export const ChangesRequested: Story = emailStory((settings) => (
  <ModerationEmail
    notification={{ ...notification, body: 'Add a photo of the finished shredder.' }}
    settings={settings}
  />
));

export const Accepted: Story = emailStory((settings) => (
  <ModerationEmail
    notification={{ ...notification, title: 'has approved Shredder v5', link: 'library/shredder-v5' }}
    settings={settings}
  />
));
