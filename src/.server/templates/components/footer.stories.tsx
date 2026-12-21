import type { Meta, StoryObj } from '@storybook/react-vite';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { Footer } from './footer';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Components/Footer',
  ...emailMeta(
    'Centred small text below the card in an app email. `Layout` fills it with the unsubscribe or service email line and the feedback link. Mirrors `Footer` in `src/.server/templates/components/footer.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory(
  () => (
    <Footer>
      This is a service email.
      <br />
      Something's not right? Send us feedback.
    </Footer>
  ),
  { partial: true },
);
