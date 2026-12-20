import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from 'react-email';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { BoxText } from './box-text';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Components/BoxText',
  ...emailMeta(
    'A grey box that sets a note apart from the rest of an app email, such as the warning on a news preview. Mirrors `BoxText` in `src/.server/templates/components/box-text.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  () => (
    <BoxText>
      <Text>Preview: if you haven't saved this news as a draft yet, links won't work.</Text>
    </BoxText>
  ),
  { partial: true },
);
