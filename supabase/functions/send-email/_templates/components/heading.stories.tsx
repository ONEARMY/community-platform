import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../../.storybook/emails/EmailPreview';
import { Heading } from './heading.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Components/Heading',
  ...emailMeta(
    'The main heading of an auth email. It is always an \`h1\`. Mirrors `Heading` in `supabase/functions/send-email/_templates/components/heading.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  () => (
    <Heading>Hey jasmine_makes! Time to login</Heading>
  ),
  { partial: true },
);
