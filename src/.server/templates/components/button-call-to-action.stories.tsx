import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { ButtonCallToAction } from './button-call-to-action';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Components/ButtonCallToAction',
  ...emailMeta(
    'A heading and button that ask the reader to comment, shown at the end of a news email. Mirrors `ButtonCallToAction` in `src/.server/templates/components/button-call-to-action.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  (settings) => <ButtonCallToAction href={`${settings.siteUrl}/news/version-5#discussion`} />,
  { partial: true },
);
