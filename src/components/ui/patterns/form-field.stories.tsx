import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CharacterCount } from '../character-count';
import { Input } from '../input';
import { Label } from '../label';

const MIN_LENGTH = 5;
const MAX_LENGTH = 60;

function FormField({ defaultValue = '', touched = false }) {
  const [value, setValue] = useState(defaultValue);
  const [isTouched, setIsTouched] = useState(touched);
  const error = isTouched && value.length < MIN_LENGTH;

  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <Label htmlFor="pattern-title" size="base">
        Research title *
      </Label>
      <p id="pattern-title-help" className="text-sm text-muted-foreground">
        Use a question, like "How do I shred PET bottles?"
      </p>
      {error && (
        <p id="pattern-title-error" className="text-sm text-destructive">
          The title needs at least {MIN_LENGTH} characters.
        </p>
      )}
      <Input
        id="pattern-title"
        variant="filled"
        value={value}
        maxLength={MAX_LENGTH}
        aria-invalid={error || undefined}
        aria-describedby={error ? 'pattern-title-help pattern-title-error' : 'pattern-title-help'}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => setIsTouched(true)}
      />
      <CharacterCount current={value.length} min={MIN_LENGTH} max={MAX_LENGTH} />
    </div>
  );
}

const meta = {
  title: 'Patterns/FormField',
  component: FormField,
  parameters: {
    docs: {
      description: {
        component:
          'A text field with its label, help text, error message and character count. Mirrors the title field on the research form (`/research/create`). The live form uses `TextInputField`, which shows the error above the input, so this pattern does too. Its label comes from `FormFieldWrapper`, which still uses theme-ui.',
      },
    },
  },
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Filled: Story = {
  args: { defaultValue: 'How do I shred PET bottles?' },
};

export const Invalid: Story = {
  args: { defaultValue: 'PET', touched: true },
};

export const AtLimit: Story = {
  args: { defaultValue: 'A'.repeat(MAX_LENGTH) },
};

export const Mobile: Story = {
  args: { defaultValue: 'PET', touched: true },
  globals: { viewport: { value: 'mobile' } },
};
