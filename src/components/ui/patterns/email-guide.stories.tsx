import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmailGuide } from 'src/pages/News/EmailGuide';
import { EmailGuideDialog } from 'src/pages/News/EmailGuideDialog';

const meta = {
  title: 'Patterns/EmailGuide',
  component: EmailGuide,
  parameters: {
    docs: {
      description: {
        component:
          'Explains who gets an email, a notification or a preview for each choice in the news editor. It has a row for each size of update and a column for who can read it. On small spaces the cells stack under their row heading. This is the real `EmailGuide` from `src/pages/News`, so it shows the text from `emailGuide.ts` in `shared/models`. It appears in the Emails we send guide for admins, and in a dialog from the "Who gets what" button in the news editor.',
      },
    },
  },
} satisfies Meta<typeof EmailGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InDialog: Story = {
  render: () => <EmailGuideDialog />,
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
