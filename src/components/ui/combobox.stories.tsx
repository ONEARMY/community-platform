import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from './combobox';
import { Label } from './label';

type Option = { value: string; label: string };
type Variant = 'default' | 'filled';

const COUNTRIES: Option[] = [
  { value: 'br', label: 'Brazil' },
  { value: 'id', label: 'Indonesia' },
  { value: 'ke', label: 'Kenya' },
  { value: 'nl', label: 'Netherlands' },
  { value: 'pt', label: 'Portugal' },
  { value: 'es', label: 'Spain' },
];

const TAGS: Option[] = [
  'Extrusion',
  'HDPE',
  'Injection',
  'Moulds',
  'PP',
  'Sheetpress',
  'Shredding',
].map((label) => ({ value: label, label }));

const Options = ({ selected = [], max = TAGS.length }: { selected?: Option[]; max?: number }) => (
  <>
    <ComboboxEmpty>No matches found</ComboboxEmpty>
    <ComboboxList>
      {(option: Option) => (
        <ComboboxItem
          key={option.value}
          value={option}
          disabled={selected.length >= max && !selected.includes(option)}
        >
          {option.label}
        </ComboboxItem>
      )}
    </ComboboxList>
  </>
);

interface SingleProps {
  id?: string;
  label?: string;
  variant?: Variant;
  defaultValue?: Option;
  disabled?: boolean;
  invalid?: boolean;
  defaultOpen?: boolean;
  describedBy?: string;
}

const Single = ({ id, label, variant, invalid, describedBy, ...props }: SingleProps) => (
  <Combobox autoHighlight items={COUNTRIES} {...props}>
    <ComboboxInput
      id={id}
      variant={variant}
      placeholder="Choose a country"
      aria-label={label}
      aria-invalid={invalid}
      aria-describedby={describedBy}
    />
    <ComboboxContent>
      <Options />
    </ComboboxContent>
  </Combobox>
);

interface MultipleProps {
  label: string;
  variant?: Variant;
  defaultValue?: Option[];
  disabled?: boolean;
  invalid?: boolean;
  max?: number;
  defaultOpen?: boolean;
}

const Multiple = ({
  label,
  variant,
  defaultValue = [],
  disabled,
  invalid,
  max,
  defaultOpen,
}: MultipleProps) => {
  const anchor = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(defaultValue);

  return (
    <Combobox
      multiple
      autoHighlight
      items={TAGS}
      value={selected}
      onValueChange={setSelected}
      disabled={disabled}
      defaultOpen={defaultOpen}
    >
      <ComboboxChips ref={anchor} variant={variant}>
        {selected.map((option) => (
          <ComboboxChip key={option.value} removeLabel={`Remove ${option.label}`}>
            {option.label}
          </ComboboxChip>
        ))}
        <ComboboxChipsInput
          aria-label={label}
          aria-invalid={invalid}
          placeholder={selected.length ? undefined : 'Choose tags'}
        />
        {selected.length > 0 && <ComboboxClear />}
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <Options selected={selected} max={max} />
      </ComboboxContent>
    </Combobox>
  );
};

const meta: Meta<typeof Combobox> = {
  title: 'Forms/Combobox',
  component: Combobox,
  parameters: {
    docs: {
      description: {
        component:
          'Chooses from a list people can search. Use it for long lists, such as countries, or with `multiple` to choose several things, such as tags. Add `autoHighlight` inside a form, so Enter chooses the first match instead of sending the form. For a short list with one choice, use Select.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Combobox>;

export const Default: Story = {
  render: () => (
    <div className="w-72">
      <Single label="Country" />
    </div>
  ),
};

export const Open: Story = {
  render: () => (
    <div className="h-72 w-72">
      <Single label="Country" defaultValue={COUNTRIES[3]} defaultOpen />
    </div>
  ),
};

export const MultipleChoice: Story = {
  render: () => (
    <div className="w-72">
      <Multiple label="Tags" defaultValue={TAGS.slice(0, 2)} />
    </div>
  ),
};

export const MaximumReached: Story = {
  render: () => (
    <div className="h-80 w-72">
      <Multiple label="Tags" defaultValue={TAGS.slice(0, 4)} max={4} defaultOpen />
    </div>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="grid w-72 gap-3">
      <Single label="Default" variant="default" />
      <Single label="Filled" variant="filled" />
      <Multiple label="Default, several" variant="default" />
      <Multiple label="Filled, several" variant="filled" />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="grid w-72 gap-3">
      <Single label="With value" defaultValue={COUNTRIES[3]} />
      <Single label="Disabled" defaultValue={COUNTRIES[3]} disabled />
      <Single label="Invalid" invalid />
      <Multiple label="Several, with values" defaultValue={TAGS.slice(0, 5)} />
      <Multiple label="Several, disabled" defaultValue={TAGS.slice(0, 1)} disabled />
      <Multiple label="Several, invalid" invalid />
    </div>
  ),
};

export const FormField: Story = {
  render: () => (
    <div className="flex w-72 flex-col gap-2">
      <Label htmlFor="story-combobox-country">Country</Label>
      <Single
        id="story-combobox-country"
        invalid
        describedBy="story-combobox-country-help story-combobox-country-error"
      />
      <p id="story-combobox-country-help" className="text-sm text-muted-foreground">
        Shown next to your name.
      </p>
      <p id="story-combobox-country-error" className="text-sm text-destructive">
        Choose a country.
      </p>
    </div>
  ),
};
