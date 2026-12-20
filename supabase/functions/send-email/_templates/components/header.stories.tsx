import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading } from './heading.tsx';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../../.storybook/emails/EmailPreview';
import { Header } from './header.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Components/Header',
  ...emailMeta(
    'A padded section at the top of an auth email card. Mirrors `Header` in `supabase/functions/send-email/_templates/components/header.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  () => (
    <Header>
      <Heading>Hey jasmine_makes!</Heading>
    </Header>
  ),
  { partial: true },
);
