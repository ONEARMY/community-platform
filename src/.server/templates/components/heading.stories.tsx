import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { Heading } from './heading';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Components/Heading',
  ...emailMeta(
    'A heading in an app email. It is an `h1` unless you pass `as`, and `customStyle` adds to its styles. Mirrors `Heading` in `src/.server/templates/components/heading.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(() => <Heading>Version 5 is out</Heading>, {
  partial: true,
});

export const Subheading: Story = emailStory(
  () => (
    <Heading as="h2" customStyle={{ textAlign: 'center' }}>
      Got a question or thought?
    </Heading>
  ),
  { partial: true },
);

export const DisplayDate: Story = emailStory(
  () => (
    <Heading as="h4" customStyle={{ color: '#696969' }}>
      Sat Mar 14 2026
    </Heading>
  ),
  { partial: true },
);
