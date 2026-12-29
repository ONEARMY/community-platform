import type { Meta, StoryObj } from '@storybook/react-vite';
import { FeedbackPage } from 'src/pages/Feedback/FeedbackPage';
import { TURNSTILE_TEST_SITE_KEY } from '../turnstile';

const meta = {
  title: 'Layouts/FeedbackPage',
  component: FeedbackPage,
  args: {
    page: 'email',
    isLoggedIn: true,
    turnstileSiteKey: null,
    isSending: false,
    onSend: () => {},
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The page people reach from the "Report a problem" link in our emails. On the site, the same form opens in a dialog: see Patterns/FeedbackDialog. Logged-in people are not asked for their email. Logged-out people also see a check that they are human. Renders `FeedbackPage` from `src/pages/Feedback` (`/feedback`). Built from Card, Alert, Input, Select, Textarea, MultipleImageInput and Button. The site header and footer are left out.',
      },
    },
  },
} satisfies Meta<typeof FeedbackPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LoggedIn: Story = {};

export const LoggedOut: Story = {
  args: { isLoggedIn: false, turnstileSiteKey: TURNSTILE_TEST_SITE_KEY },
};

export const Failed: Story = {
  args: {
    result: {
      isSent: false,
      error: "We couldn't send your report. Try again in a few minutes.",
    },
  },
};

export const Sent: Story = {
  args: { result: { isSent: true, error: null } },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
