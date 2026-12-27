import { useSearchParams } from 'react-router';
import { ALL_VALUE, isEveryValue } from 'src/utils/contentState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import Close from '@/components/ui/icons/close.svg?react';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { adminLabels } from './labels';

export interface AdminFilterOption {
  value: string;
  label: string;
}

export interface AdminFilter {
  param: string;
  label: string;
  options: AdminFilterOption[];
  selected: string[];
  defaultSelected: string[];
  multiple: boolean;
}

interface IProps {
  id: string;
  filters: AdminFilter[];
  shownCount: number;
  totalCount: number;
}

function isSameSelection(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((value) => b.includes(value));
}

function everyValue(filter: AdminFilter) {
  return filter.multiple ? filter.options.map((option) => option.value) : [ALL_VALUE];
}

export function filterParamValue(filter: AdminFilter, selected: string[]) {
  if (isSameSelection(selected, filter.defaultSelected)) {
    return null;
  }
  const values = filter.options.map((option) => option.value);
  if (filter.multiple && isEveryValue(selected, values)) {
    return ALL_VALUE;
  }
  return values.filter((value) => selected.includes(value)).join(',');
}

function chipText(filter: AdminFilter) {
  const labels = filter.options
    .filter((option) => filter.selected.includes(option.value))
    .map((option) => option.label);
  return `${filter.label}: ${labels.join(', ')}`;
}

export function AdminFilterMenu({ id, filters, shownCount, totalCount }: IProps) {
  const [, setSearchParams] = useSearchParams();

  const update = (changes: { filter: AdminFilter; selected: string[] }[]) => {
    setSearchParams((params) => {
      const next = new URLSearchParams(params);
      for (const { filter, selected } of changes) {
        const value = filterParamValue(filter, selected);
        if (value === null) {
          next.delete(filter.param);
        } else {
          next.set(filter.param, value);
        }
      }
      next.delete('page');
      return next;
    });
  };

  const toggle = (filter: AdminFilter, value: string, checked: boolean) => {
    const selected = checked
      ? [...filter.selected, value]
      : filter.selected.filter((selectedValue) => selectedValue !== value);
    update([{ filter, selected }]);
  };

  const isDefault = filters.every((filter) =>
    isSameSelection(filter.selected, filter.defaultSelected),
  );
  const chips = filters.filter((filter) => !isSameSelection(filter.selected, everyValue(filter)));

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {shownCount < totalCount
            ? adminLabels.filters.shown(shownCount, totalCount)
            : adminLabels.filters.total(totalCount)}
        </span>
        <Popover>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            {adminLabels.filters.button}
          </PopoverTrigger>
          <PopoverContent align="end">
            <PopoverTitle className="sr-only">{adminLabels.filters.button}</PopoverTitle>
            {filters.map((filter) =>
              filter.multiple ? (
                <fieldset key={filter.param} className="flex flex-col gap-2">
                  <legend className="mb-2 font-medium">{filter.label}</legend>
                  {filter.options.map((option) => {
                    const checkboxId = `${id}-${filter.param}-${option.value}`;
                    const checked = filter.selected.includes(option.value);
                    return (
                      <Label key={option.value} htmlFor={checkboxId} weight="normal">
                        <Checkbox
                          id={checkboxId}
                          checked={checked}
                          disabled={checked && filter.selected.length === 1}
                          onCheckedChange={(value) => toggle(filter, option.value, value)}
                        />
                        {option.label}
                      </Label>
                    );
                  })}
                </fieldset>
              ) : (
                <div key={filter.param} className="flex flex-col gap-2">
                  <Label htmlFor={`${id}-${filter.param}`}>{filter.label}</Label>
                  <Select
                    items={filter.options}
                    value={filter.selected[0]}
                    onValueChange={(value) => update([{ filter, selected: [value as string] }])}
                  >
                    <SelectTrigger id={`${id}-${filter.param}`} className="w-full">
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
              ),
            )}
            <Button
              variant="ghost"
              size="sm"
              disabled={isDefault}
              onClick={() =>
                update(filters.map((filter) => ({ filter, selected: filter.defaultSelected })))
              }
            >
              {adminLabels.filters.reset}
            </Button>
          </PopoverContent>
        </Popover>
      </div>
      {chips.length > 0 && (
        <ul className="flex flex-wrap justify-end gap-1">
          {chips.map((filter) => {
            const text = chipText(filter);
            return (
              <li key={filter.param}>
                <Badge variant="outline">
                  {text}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={adminLabels.filters.remove(text)}
                    onClick={() => update([{ filter, selected: everyValue(filter) }])}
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
