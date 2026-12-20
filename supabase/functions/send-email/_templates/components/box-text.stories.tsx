import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from 'react-email';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../../.storybook/emails/EmailPreview';
import { BoxText } from './box-text.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Components/BoxText',
  ...emailMeta(
    'A grey box that sets a note apart from the rest of an auth email. Mirrors `BoxText` in `supabase/functions/send-email/_templates/components/box-text.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  () => (
    <BoxText>
      <Text>If you did not request this email, you can safely ignore it.</Text>
    </BoxText>
  ),
  { partial: true },
);
