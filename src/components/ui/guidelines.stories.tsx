import type { Meta, StoryObj } from '@storybook/react-vite';
import { Guidelines } from './guidelines';

const meta: Meta<typeof Guidelines> = {
  title: 'Platform/Guidelines',
  component: Guidelines,
  parameters: {
    docs: {
      description: {
        component:
          'Use Guidelines next to a create or edit form to show the numbered steps for posting, such as on the research, question, library and news forms.',
      },
    },
  },
  args: {
    title: 'How does it work?',
    steps: [
      <>Choose what you want to share</>,
      <>
        Read{' '}
        <a
          rel="noopener noreferrer"
          target="_blank"
          className="text-info hover:underline"
          href="/academy/guides/research"
        >
          our guidelines
        </a>
      </>,
      <>Prepare your text and images</>,
    ],
  },
};
export default meta;

type Story = StoryObj<typeof Guidelines>;

export const Default: Story = {};

export const LongContent: Story = {
  args: {
    steps: [
      <>Pick a category and who can see it, so the right people hear about it</>,
      <>Give enough detail for people to help, including what you have already tried</>,
    ],
  },
  render: (args) => (
    <div className="w-96 max-w-full">
      <Guidelines {...args} />
    </div>
  ),
};
