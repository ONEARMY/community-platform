import { OptionSelect } from './OptionSelect';
import type { FieldProps, SelectOption } from './types';

interface Props extends FieldProps {
  options: SelectOption[];
  placeholder?: string;
}

export const SelectField = ({ input, meta, ...rest }: Props) => {
  const showError = Boolean(meta.error && meta.touched);

  return (
    <div className="flex flex-col gap-1">
      {showError && <p className="text-sm text-destructive">{meta.error}</p>}
      <OptionSelect
        {...rest}
        value={input.value}
        onChange={input.onChange}
        variant="filled"
        aria-invalid={showError}
        className="w-full"
      />
    </div>
  );
};
