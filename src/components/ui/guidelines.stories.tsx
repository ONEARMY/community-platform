import type { Meta, StoryObj } from '@storybook/react-vite';
import { Guidelines } from './guidelines';

const meta: Meta<typeof Guidelines> = {
  title: 'ui/Guidelines',
  component: Guidelines,
  args: {
    title: 'How does it work?',
    steps: [
      <>
        Choose a topic you want to research{' '}
        <span role="img" aria-label="raised-hand">
          🙌
        </span>
      </>,
      <>
        Read{' '}
        <a
          rel="noopener noreferrer"
          target="_blank"
          className="text-info hover:underline"
          href="/academy/guides/research"
        >
          our guidelines{' '}
          <span role="img" aria-label="nerd-face">
            🤓
          </span>
        </a>
      </>,
      <>
        Write your introduction{' '}
        <span role="img" aria-label="archive-box">
          🗄️
        </span>
      </>,
    ],
  },
};
export default meta;

type Story = StoryObj<typeof Guidelines>;

export const Default: Story = {};
