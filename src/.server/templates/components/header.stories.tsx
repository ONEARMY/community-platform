import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { Header } from './header';
import { Heading } from './heading';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Components/Header',
  ...emailMeta(
    'A padded section at the top of an app email card, holding its heading. Mirrors `Header` in `src/.server/templates/components/header.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  () => (
    <Header>
      <Heading customStyle={{ padding: '0 20px' }}>jasmine_makes left a comment on Shredder v5</Heading>
    </Header>
  ),
  { partial: true },
);
