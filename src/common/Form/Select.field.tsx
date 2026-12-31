import { Select } from 'oa-components';
import React from 'react';
import { Flex, Text } from 'theme-ui';

import { FieldContainer } from './FieldContainer';

import type { FieldProps } from './types';

interface ISelectOption {
  value: string;
  label: string;
}
interface ISelectFieldProps extends FieldProps {
  options?: ISelectOption[];
  placeholder?: string;
  style?: React.CSSProperties;
  onCustomChange?: (value: string | string[] | null | undefined) => void;
  showError?: boolean;
}

// annoyingly react-final-form saves the full option as values (not just the value field)
// therefore the following two functions are used for converting to-from string values and field options

// depending on select type (e.g. multi) and option selected get value
const getValueFromSelect = (v: ISelectOption | ISelectOption[] | null | undefined) =>
  v ? (Array.isArray(v) ? v.map((el) => el.value) : v.value) : v;

// given current values find the relevant select options
const getValueForSelect = (opts: ISelectOption[] = [], v: string | string[] | null | undefined) => {
  const findVal = (optVal: string) => opts.find((o) => o.value === optVal);
  return v
    ? Array.isArray(v)
      ? v.map((optVal) => findVal(optVal) as ISelectOption)
      : findVal(v)
    : null;
};

const defaultProps: Partial<ISelectFieldProps> = {
  getOptionLabel: (option: ISelectOption) => option.label,
  getOptionValue: (option: ISelectOption) => option.value,
  options: [],
};

export const SelectField = ({
  input,
  meta,
  onCustomChange,
  showError = true,
  ...rest
}: ISelectFieldProps) => (
  // note, we first use a div container so that default styles can be applied
  <Flex sx={{ padding: 0, flexDirection: 'column', gap: 1 }}>
    {showError && meta.error && meta.touched && (
      <Text sx={{ fontSize: 1, color: 'error' }}>{meta.error}</Text>
    )}

    <FieldContainer
      invalid={meta.error && meta.touched}
      style={rest.style}
      data-cy={rest['data-cy']}
    >
      <Select
        onChange={(v) => {
          const value = getValueFromSelect(v);
          input.onChange(value);
          if (onCustomChange) {
            onCustomChange(value);
          }
        }}
        onBlur={input.onBlur}
        onFocus={input.onFocus}
        value={getValueForSelect(rest.options, input.value)}
        variant={meta?.error && meta?.touched ? 'formError' : 'form'}
        {...defaultProps}
        {...(rest as any)}
      />
    </FieldContainer>
  </Flex>
);
