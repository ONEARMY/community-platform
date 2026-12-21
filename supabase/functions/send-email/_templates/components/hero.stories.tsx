import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../../.storybook/emails/EmailPreview';
import { Hero } from './hero.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Components/Hero',
  ...emailMeta(
    'Bold text under the heading that says what the auth email is for. Mirrors `Hero` in `supabase/functions/send-email/_templates/components/hero.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  () => (
    <Hero>You requested a magic link for fast login</Hero>
  ),
  { partial: true },
);
