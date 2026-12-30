import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Label } from './label';

const meta: Meta<typeof Select> = {
  title: 'Forms/Select',
  component: Select,
};
export default meta;

type Story = StoryObj<typeof Select>;

const CATEGORY_TYPE_OPTIONS = [
  { value: 'questions', label: 'Questions' },
  { value: 'projects', label: 'Projects' },
  { value: 'research', label: 'Research' },
  { value: 'news', label: 'News' },
];

export const Default: Story = {
  render: () => (
    <Select items={CATEGORY_TYPE_OPTIONS}>
      <SelectTrigger className="w-48" aria-label="Type">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {CATEGORY_TYPE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
};

export const WithDefaultValue: Story = {
  render: () => (
    <Select items={CATEGORY_TYPE_OPTIONS} defaultValue="projects">
      <SelectTrigger className="w-48" aria-label="Type">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {CATEGORY_TYPE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Select items={CATEGORY_TYPE_OPTIONS} disabled>
      <SelectTrigger className="w-48" aria-label="Type">
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {CATEGORY_TYPE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ),
};

function CategorySelect(props: {
  id?: string;
  label?: string;
  disabled?: boolean;
  invalid?: boolean;
  defaultValue?: string;
  describedBy?: string;
}) {
  return (
    <Select items={CATEGORY_TYPE_OPTIONS} disabled={props.disabled} defaultValue={props.defaultValue}>
      <SelectTrigger
        id={props.id}
        className="w-48"
        aria-label={props.label}
        aria-invalid={props.invalid}
        aria-describedby={props.describedBy}
      >
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {CATEGORY_TYPE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export const Invalid: Story = {
  render: () => <CategorySelect label="Type" invalid />,
};

export const FormField: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-2">
      <Label htmlFor="story-select-type">Type</Label>
      <CategorySelect
        id="story-select-type"
        invalid
        describedBy="story-select-type-help story-select-type-error"
      />
      <p id="story-select-type-help" className="text-sm text-muted-foreground">
        Where this category appears on the platform.
      </p>
      <p id="story-select-type-error" className="text-sm text-destructive">
        Choose a type.
      </p>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="grid gap-3">
      <CategorySelect label="Default" />
      <CategorySelect label="With value" defaultValue="projects" />
      <CategorySelect label="Disabled" defaultValue="projects" disabled />
      <CategorySelect label="Invalid" invalid />
    </div>
  ),
};

export const Filters: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Select items={CATEGORY_TYPE_OPTIONS} defaultValue="projects">
        <SelectTrigger variant="filter" aria-label="Type">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CATEGORY_TYPE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select items={CATEGORY_TYPE_OPTIONS} defaultValue="research">
        <SelectTrigger variant="filter-active" aria-label="Changed type">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CATEGORY_TYPE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
};
