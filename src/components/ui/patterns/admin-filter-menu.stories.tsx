import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { shortFormatNumber } from 'src/utils/helpers';
import { Badge } from '../badge';
import { Button } from '../button';
import { Checkbox } from '../checkbox';
import Close from '../icons/close.svg?react';
import { Label } from '../label';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '../popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../select';

export type FilterOption = { value: string; label: string };

export type Filter = {
  param: string;
  label: string;
  options: FilterOption[];
  defaultSelected: string[];
  multiple: boolean;
};

export const stateFilter: Filter = {
  param: 'state',
  label: 'State',
  options: [
    { value: 'published', label: 'Published' },
    { value: 'draft', label: 'Draft' },
    { value: 'deleted', label: 'Deleted' },
  ],
  defaultSelected: ['published'],
  multiple: true,
};

export const moderationFilter: Filter = {
  param: 'status',
  label: 'Moderation',
  options: [
    { value: 'all', label: 'All' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'awaiting-moderation', label: 'Awaiting moderation' },
    { value: 'rejected', label: 'Rejected' },
  ],
  defaultSelected: ['all'],
  multiple: false,
};

export const categoryFilter: Filter = {
  param: 'category',
  label: 'Category',
  options: [
    { value: 'all', label: 'All' },
    { value: '1', label: 'Guides' },
    { value: '2', label: 'Machines' },
    { value: '3', label: 'Moulds' },
  ],
  defaultSelected: ['all'],
  multiple: false,
};

const isSame = (a: string[], b: string[]) =>
  a.length === b.length && a.every((value) => b.includes(value));

const everyValue = (filter: Filter) =>
  filter.multiple ? filter.options.map((option) => option.value) : ['all'];

export type Selection = Record<string, string[]>;

export const defaultSelection = (filters: Filter[]): Selection =>
  Object.fromEntries(filters.map((filter) => [filter.param, filter.defaultSelected]));

type AdminFilterMenuProps = {
  filters: Filter[];
  selection: Selection;
  onChange: (selection: Selection) => void;
  shownCount: number;
  totalCount: number;
};

export function AdminFilterMenu({
  filters,
  selection,
  onChange,
  shownCount,
  totalCount,
}: AdminFilterMenuProps) {
  const set = (param: string, values: string[]) => onChange({ ...selection, [param]: values });
  const isDefault = filters.every((filter) =>
    isSame(selection[filter.param], filter.defaultSelected),
  );
  const chips = filters.filter((filter) => !isSame(selection[filter.param], everyValue(filter)));

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">
          {shownCount < totalCount
            ? `${shortFormatNumber(shownCount)} of ${shortFormatNumber(totalCount)}`
            : `Total: ${shortFormatNumber(totalCount)}`}
        </span>
        <Popover>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>Filter</PopoverTrigger>
          <PopoverContent align="end">
            <PopoverTitle className="sr-only">Filter</PopoverTitle>
            {filters.map((filter) => {
              const selected = selection[filter.param];
              return filter.multiple ? (
                <fieldset key={filter.param} className="flex flex-col gap-2">
                  <legend className="mb-2 font-medium">{filter.label}</legend>
                  {filter.options.map((option) => {
                    const id = `pattern-filter-${filter.param}-${option.value}`;
                    const checked = selected.includes(option.value);
                    return (
                      <Label key={option.value} htmlFor={id} weight="normal">
                        <Checkbox
                          id={id}
                          checked={checked}
                          disabled={checked && selected.length === 1}
                          onCheckedChange={(value) =>
                            set(
                              filter.param,
                              value
                                ? [...selected, option.value]
                                : selected.filter((item) => item !== option.value),
                            )
                          }
                        />
                        {option.label}
                      </Label>
                    );
                  })}
                </fieldset>
              ) : (
                <div key={filter.param} className="flex flex-col gap-2">
                  <Label htmlFor={`pattern-filter-${filter.param}`}>{filter.label}</Label>
                  <Select
                    items={filter.options}
                    value={selected[0]}
                    onValueChange={(value) => set(filter.param, [value as string])}
                  >
                    <SelectTrigger id={`pattern-filter-${filter.param}`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {filter.options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            })}
            <Button
              variant="ghost"
              size="sm"
              disabled={isDefault}
              onClick={() => onChange(defaultSelection(filters))}
            >
              Reset to default
            </Button>
          </PopoverContent>
        </Popover>
      </div>
      {chips.length > 0 && (
        <ul className="flex flex-wrap justify-end gap-1">
          {chips.map((filter) => {
            const labels = filter.options
              .filter((option) => selection[filter.param].includes(option.value))
              .map((option) => option.label);
            const text = `${filter.label}: ${labels.join(', ')}`;
            return (
              <li key={filter.param}>
                <Badge variant="outline">
                  {text}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${text}`}
                    onClick={() => set(filter.param, everyValue(filter))}
                  >
                    <Close />
                  </Button>
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

type StoryProps = {
  filters: Filter[];
  initialSelection?: Selection;
  totalCount: number;
};

function FilterMenuStory({ filters, initialSelection, totalCount }: StoryProps) {
  const [selection, setSelection] = useState(initialSelection ?? defaultSelection(filters));
  const shownCount = selection.state?.length === 3 ? totalCount : 8;

  return (
    <AdminFilterMenu
      filters={filters}
      selection={selection}
      onChange={setSelection}
      shownCount={shownCount}
      totalCount={totalCount}
    />
  );
}

const meta = {
  title: 'Patterns/AdminFilterMenu',
  component: FilterMenuStory,
  args: { filters: [stateFilter], totalCount: 13 },
  parameters: {
    docs: {
      description: {
        component:
          'The Filter button on the admin content pages: News, Projects, Research, Questions and Remakes. It opens a popover with a State checklist, a Category select on all of them except Remakes, and a Moderation select on Projects. Only published items show by default, with a chip that says so. Removing the chip shows everything. The count shows how many items match out of all of them. Mirrors `AdminFilterMenu` in `src/pages/Admin`, which keeps the filters in the URL. Built from Popover, Checkbox, Label, Select, Badge and Button.',
      },
    },
  },
} satisfies Meta<typeof FilterMenuStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCategory: Story = {
  args: { filters: [stateFilter, categoryFilter] },
};

export const WithModeration: Story = {
  args: { filters: [stateFilter, categoryFilter, moderationFilter] },
};

export const SeveralStates: Story = {
  args: {
    filters: [stateFilter, moderationFilter],
    initialSelection: { state: ['published', 'draft'], status: ['awaiting-moderation'] },
  },
};

export const Everything: Story = {
  args: { initialSelection: { state: ['published', 'draft', 'deleted'] } },
};

export const Mobile: Story = {
  args: { filters: [stateFilter, moderationFilter] },
  globals: { viewport: { value: 'mobile' } },
};
