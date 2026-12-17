import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from './textarea';
import { Label } from './label';

const meta: Meta<typeof Textarea> = {
  title: 'Forms/Textarea',
  component: Textarea,
  args: {
    placeholder: 'Write a description...',
  },
};
export default meta;

type Story = StoryObj<typeof Textarea>;

export const Default: Story = {};

export const WithValue: Story = {
  args: { defaultValue: 'A short description of this category.' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Cannot edit this' },
};

export const Filled: Story = {
  args: { variant: 'filled', defaultValue: 'A short description of this category.' },
};

export const Invalid: Story = {
  args: { 'aria-invalid': true, defaultValue: 'Too short' },
};

export const Caption: Story = {
  args: { variant: 'caption', placeholder: 'Add a caption...' },
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid w-80 gap-3">
      <Textarea aria-label="Default" placeholder="Default" />
      <Textarea aria-label="Filled" variant="filled" placeholder="Filled" />
      <Textarea aria-label="Caption" variant="caption" placeholder="Caption" />
    </div>
  ),
};

export const FormField: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-2">
      <Label htmlFor="story-textarea-description">Description</Label>
      <Textarea
        id="story-textarea-description"
        defaultValue="Too short"
        aria-invalid
        aria-describedby="story-textarea-description-help story-textarea-description-error"
      />
      <p id="story-textarea-description-help" className="text-sm text-muted-foreground">
        Tell people what this is about in a sentence or two.
      </p>
      <p id="story-textarea-description-error" className="text-sm text-destructive">
        The description must be at least 20 characters.
      </p>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="grid w-80 gap-3">
      <Textarea aria-label="Default" placeholder="Default" />
      <Textarea aria-label="With value" defaultValue="With value" />
      <Textarea aria-label="Disabled" defaultValue="Disabled" disabled />
      <Textarea aria-label="Invalid" defaultValue="Invalid" aria-invalid />
    </div>
  ),
};

export const LongValue: Story = {
  args: {
    defaultValue:
      'We collected plastic from the beach every weekend for a year, sorted it by type and shredded it with a machine we built ourselves. This is how we did it, what went wrong, and what we would change next time.\n\nThe second paragraph shows how the field grows with its content.',
  },
};
