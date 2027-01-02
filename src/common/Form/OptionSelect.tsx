import type { ComponentProps } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { SelectOption } from './types';

interface Props
  extends Omit<ComponentProps<typeof SelectTrigger>, 'children' | 'onChange' | 'value'> {
  options: SelectOption[];
  value?: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const OptionSelect = ({ options, value, onChange, placeholder, ...rest }: Props) => (
  <Select
    items={options}
    value={value || null}
    onValueChange={(selected) => selected !== null && onChange(selected)}
  >
    <SelectTrigger {...rest}>
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent>
      {options.map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);
