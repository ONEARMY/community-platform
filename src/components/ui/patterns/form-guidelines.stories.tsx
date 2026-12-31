import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Card } from '../card';

type FormGuidelinesProps = {
  title: string;
  steps: ReactNode[];
};

function FormGuidelines({ title, steps }: FormGuidelinesProps) {
  return (
    <Card variant="flat" className="max-w-100">
      <h2 className="pb-1 font-heading text-card-heading font-normal">{title}</h2>
      <ol className="flex list-inside list-decimal flex-col gap-2.5 text-sm text-muted-foreground">
        {steps.map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ol>
    </Card>
  );
}

const meta = {
  title: 'Patterns/FormGuidelines',
  component: FormGuidelines,
  args: {
    title: 'How does it work?',
    steps: [
      'Choose a topic you want to research',
      <>
        Read{' '}
        <a className="text-info hover:underline" href="#research-guidelines">
          our guidelines
        </a>
      </>,
      'Write your introduction',
      "Come back when you've made progress",
      'Keep doing this',
      'Be proud',
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'Shows the numbered steps for posting beside the research, question, library and news forms, and above the form on small screens. Mirrors `FormGuidelines` in `src/common/Form`, as used on the research form. Built from Card.',
      },
    },
  },
} satisfies Meta<typeof FormGuidelines>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongContent: Story = {
  args: {
    steps: [
      'Pick a category and who can see it, so the right people hear about it',
      'Give enough detail for people to help, including what you have already tried',
    ],
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
