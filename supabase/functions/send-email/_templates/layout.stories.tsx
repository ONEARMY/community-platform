import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from 'react-email';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../../.storybook/emails/EmailPreview';
import { Layout } from './layout.tsx';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/Auth/Components/Layout',
  ...emailMeta(
    'The shell every auth email sits in: the logo, a white card for the content, and a footer saying it is a service email. Unlike the app layout, the logo is not a link, the card has its own padding and the font is Varela Round. Mirrors `Layout` in `supabase/functions/send-email/_templates/layout.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

export const Default: Story = emailStory((settings) => (
  <Layout preview="A service email" settings={settings}>
    <Text>Email content goes here.</Text>
  </Layout>
));
