import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './input';
import { Label } from './label';

const meta: Meta<typeof Input> = {
  title: 'Forms/Input',
  component: Input,
  args: {
    placeholder: 'Type something...',
  },
};
export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {};

export const WithValue: Story = {
  args: { defaultValue: 'Precious Plastic' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Cannot edit this' },
};

export const Invalid: Story = {
  args: { 'aria-invalid': true, defaultValue: 'Invalid value' },
};

export const Email: Story = {
  args: { type: 'email', placeholder: 'you@example.com' },
};

export const Filled: Story = {
  args: { variant: 'filled', defaultValue: 'Precious Plastic' },
};

export const Search: Story = {
  args: { variant: 'search', type: 'search', 'aria-label': 'Search', defaultValue: 'sheet press' },
};

export const SearchWithBack: Story = {
  args: {
    variant: 'searchWithBack',
    type: 'search',
    'aria-label': 'Search',
    defaultValue: 'sheet press',
  },
};

export const FormField: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-2">
      <Label htmlFor="story-input-title">Title</Label>
      <Input
        id="story-input-title"
        defaultValue="Bin"
        aria-invalid
        aria-describedby="story-input-title-help story-input-title-error"
      />
      <p id="story-input-title-help" className="text-sm text-muted-foreground">
        Between 5 and 50 characters.
      </p>
      <p id="story-input-title-error" className="text-sm text-destructive">
        The title must be at least 5 characters.
      </p>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="grid w-64 gap-3">
      <Input aria-label="Default" placeholder="Default" />
      <Input aria-label="With value" defaultValue="With value" />
      <Input aria-label="Disabled" defaultValue="Disabled" disabled />
      <Input aria-label="Invalid" defaultValue="Invalid" aria-invalid />
    </div>
  ),
};

export const LongValue: Story = {
  args: {
    defaultValue:
      'A very long value that is wider than the input, to check how the text is cut off at the edge',
  },
};
