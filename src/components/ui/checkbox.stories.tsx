import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './checkbox';
import { Label } from './label';

const meta: Meta<typeof Checkbox> = {
  title: 'Forms/Checkbox',
  component: Checkbox,
  args: { 'aria-label': 'Accept the terms' },
};
export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {};

export const Checked: Story = {
  args: { defaultChecked: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Invalid: Story = {
  args: { 'aria-invalid': true },
};

export const WithLabel: Story = {
  render: () => (
    <Label htmlFor="story-consent" style={{ alignItems: 'flex-start', fontWeight: 400 }}>
      <Checkbox id="story-consent" />
      <span style={{ fontSize: 14 }}>I agree to the Terms of Service and Privacy Policy</span>
    </Label>
  ),
};

export const FormField: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-2">
      <Label htmlFor="story-checkbox-terms" weight="normal" className="items-start">
        <Checkbox
          id="story-checkbox-terms"
          aria-invalid
          aria-describedby="story-checkbox-terms-help story-checkbox-terms-error"
        />
        <span>I agree to the Terms of Service and Privacy Policy</span>
      </Label>
      <p id="story-checkbox-terms-help" className="text-sm text-muted-foreground">
        You can read both before signing up.
      </p>
      <p id="story-checkbox-terms-error" className="text-sm text-destructive">
        You need to agree before you can continue.
      </p>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="grid gap-3">
      <Label weight="normal">
        <Checkbox />
        Default
      </Label>
      <Label weight="normal">
        <Checkbox defaultChecked />
        Checked
      </Label>
      <Label weight="normal">
        <Checkbox disabled />
        Disabled
      </Label>
      <Label weight="normal">
        <Checkbox disabled defaultChecked />
        Disabled and checked
      </Label>
      <Label weight="normal">
        <Checkbox aria-invalid />
        Invalid
      </Label>
    </div>
  ),
};
