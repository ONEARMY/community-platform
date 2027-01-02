import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import type { FieldProps, SelectOption } from './types';

interface Props extends FieldProps {
  options: SelectOption[];
  emptyMessage: string;
  placeholder?: string;
}

export const ComboboxField = ({
  input,
  meta,
  options,
  emptyMessage,
  'data-cy': dataCy,
  ...rest
}: Props) => {
  const showError = Boolean(meta.error && meta.touched);

  return (
    <div data-cy={dataCy} className="flex flex-col gap-1">
      {showError && <p className="text-sm text-destructive">{meta.error}</p>}
      <Combobox
        autoHighlight
        items={options}
        value={options.find(({ value }) => value === input.value) ?? null}
        onValueChange={(option: SelectOption | null) => option && input.onChange(option.value)}
      >
        <ComboboxInput {...rest} variant="filled" aria-invalid={showError} />
        <ComboboxContent>
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList>
            {(option: SelectOption) => (
              <ComboboxItem key={option.value} value={option}>
                {option.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};
