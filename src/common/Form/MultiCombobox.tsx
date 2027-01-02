import { useRef } from 'react';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import type { SelectOption } from './types';

interface Props {
  options: SelectOption[];
  value: SelectOption[];
  onChange: (value: SelectOption[]) => void;
  onSearch?: (query: string) => void;
  emptyMessage: string;
  id?: string;
  max?: number;
  placeholder?: string;
  'aria-label'?: string;
  'data-cy'?: string;
}

export const MultiCombobox = ({
  options,
  value,
  onChange,
  onSearch,
  emptyMessage,
  max = Number.POSITIVE_INFINITY,
  placeholder,
  'data-cy': dataCy,
  ...rest
}: Props) => {
  const anchor = useRef<HTMLDivElement>(null);
  const isFull = value.length >= max;
  const highlightFirst = onSearch ? 'always' : true;
  const isSelected = (option: SelectOption) => value.some((x) => x.value === option.value);

  return (
    <div data-cy={dataCy} className="w-full">
      <Combobox
        multiple
        autoHighlight={highlightFirst as boolean}
        items={options}
        value={value}
        onValueChange={onChange}
        onInputValueChange={onSearch}
        isItemEqualToValue={(a: SelectOption, b: SelectOption) => a.value === b.value}
      >
        <ComboboxChips ref={anchor} variant="filled">
          {value.map((option) => (
            <ComboboxChip key={option.value} removeLabel={`Remove ${option.label}`}>
              {option.label}
            </ComboboxChip>
          ))}
          <ComboboxChipsInput placeholder={value.length ? undefined : placeholder} {...rest} />
          {value.length > 0 && <ComboboxClear />}
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList>
            {(option: SelectOption) => (
              <ComboboxItem
                key={option.value}
                value={option}
                disabled={isFull && !isSelected(option)}
              >
                {option.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};
