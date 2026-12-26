import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Checkbox } from '../checkbox';
import { Label } from '../label';

type CheckboxGroupProps = {
  legend: string;
  options: string[];
  defaultTicked?: string[];
};

export function CheckboxGroup({ legend, options, defaultTicked = options }: CheckboxGroupProps) {
  const [ticked, setTicked] = useState(defaultTicked);
  const legendId = `pattern-${legend.toLowerCase().replace(/\s+/g, '-')}-legend`;

  const toggle = (option: string, checked: boolean) =>
    setTicked((current) =>
      checked ? [...current, option] : current.filter((value) => value !== option),
    );

  return (
    <div role="group" aria-labelledby={legendId} className="flex flex-col gap-2">
      <span id={legendId} className="text-sm font-medium">
        {legend}
      </span>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {options.map((option) => (
          <Label key={option} weight="normal">
            <Checkbox
              checked={ticked.includes(option)}
              onCheckedChange={(checked) => toggle(option, checked)}
            />
            {option}
          </Label>
        ))}
      </div>
    </div>
  );
}

const meta = {
  title: 'Patterns/CheckboxGroup',
  component: CheckboxGroup,
  excludeStories: ['CheckboxGroup'],
  args: {
    legend: 'Profile type',
    options: ['Member', 'Workspace', 'Machine Builder', 'Community Point', 'Collection Point'],
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A short list of options to tick, under a small heading. The options wrap onto more lines when space runs out. Use it to filter by a few known values. For one yes or no choice, use a single Checkbox or a Switch. For a long list, use a Select. Mirrors `OptionList`, the Profile type and Badge held filters on Audience › Export (`/admin/users/export`).',
      },
    },
  },
} satisfies Meta<typeof CheckboxGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SomeTicked: Story = {
  args: { defaultTicked: ['Member', 'Workspace'] },
};

export const NoneTicked: Story = {
  args: { defaultTicked: [] },
};

export const Badges: Story = {
  args: {
    legend: 'Badge held',
    options: ['Boost', 'Member', 'Power', 'PRO', 'Start', 'No badge'],
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
