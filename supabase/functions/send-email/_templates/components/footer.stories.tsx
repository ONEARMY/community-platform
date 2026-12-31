import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../../.storybook/emails/EmailPreview';
import { Footer } from './footer.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Components/Footer',
  ...emailMeta(
    'Centred small text below the card in an auth email. \`Layout\` fills it with the service email line and the feedback link. Mirrors `Footer` in `supabase/functions/send-email/_templates/components/footer.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  () => (
    <Footer>
      This is a service email.
      <br />
      Something is not right? Send us feedback.
    </Footer>
  ),
  { partial: true },
);
