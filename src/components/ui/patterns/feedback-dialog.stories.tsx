import type { Meta, StoryObj } from '@storybook/react-vite';
import { FeedbackDialogBody } from 'src/pages/Feedback/FeedbackDialog';
import { Dialog, DialogContent } from '../dialog';
import { TURNSTILE_TEST_SITE_KEY } from '../turnstile';

const meta = {
  title: 'Patterns/FeedbackDialog',
  component: FeedbackDialogBody,
  decorators: [
    (Story) => (
      <Dialog defaultOpen disablePointerDismissal>
        <DialogContent size="lg" backdrop="dim" className="max-h-11/12 overflow-y-auto">
          <Story />
        </DialogContent>
      </Dialog>
    ),
  ],
  args: {
    page: 'https://community.preciousplastic.com/library?sort=Newest',
    isLoggedIn: true,
    turnstileSiteKey: null,
    isSending: false,
    onSend: () => {},
  },
  parameters: {
    docs: {
      description: {
        component:
          'The dialog that opens from the "Report a problem" button on every page. It shows the page people were on, which they can\'t change. Logged-in people are not asked for their email. Logged-out people also see a check that they are human. A click outside doesn\'t close it, so nobody loses what they wrote. Renders `FeedbackDialogBody` from `src/pages/Feedback`. Built from Dialog, Alert, Input, Select, Textarea, MultipleImageInput and Button.',
      },
      story: { inline: false, height: '720px' },
    },
  },
} satisfies Meta<typeof FeedbackDialogBody>;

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
