import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ColorInput } from './color-input';
import { Label } from './label';

const meta: Meta<typeof ColorInput> = {
  title: 'Forms/ColorInput',
  component: ColorInput,
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return <ColorInput {...args} value={value} onChange={setValue} />;
  },
  args: {
    value: '#fee77b',
    'aria-label': 'Primary colour',
  },
};
export default meta;

type Story = StoryObj<typeof ColorInput>;

export const Default: Story = {};

export const ShortHex: Story = {
  args: { value: '#f0b' },
};

export const EmptyWithPlaceholder: Story = {
  args: { value: '', placeholder: '#fff0b4' },
};

export const Invalid: Story = {
  args: { value: 'not a colour', 'aria-invalid': true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

function ColorInputHarness(props: Omit<React.ComponentProps<typeof ColorInput>, 'onChange'>) {
  const [value, setValue] = useState(props.value);
  return <ColorInput {...props} value={value} onChange={setValue} />;
}

export const FormField: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-2">
      <Label htmlFor="story-color-primary">Primary colour</Label>
      <ColorInputHarness
        id="story-color-primary"
        value="#fee7"
        aria-invalid
        aria-describedby="story-color-primary-help story-color-primary-error"
      />
      <p id="story-color-primary-help" className="text-sm text-muted-foreground">
        Used for buttons and highlights across the platform.
      </p>
      <p id="story-color-primary-error" className="text-sm text-destructive">
        Enter a hex colour, such as #fee77b.
      </p>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="grid w-64 gap-3">
      <ColorInputHarness value="#fee77b" aria-label="Default" />
      <ColorInputHarness value="" placeholder="#fff0b4" aria-label="Empty" />
      <ColorInputHarness value="#fee77b" disabled aria-label="Disabled" />
      <ColorInputHarness value="not a colour" aria-invalid aria-label="Invalid" />
    </div>
  ),
};
