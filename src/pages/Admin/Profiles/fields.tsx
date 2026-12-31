import type { ReactNode } from 'react';
import { Field } from 'react-final-form';
import { SettingsField } from 'src/pages/UserSettings/content/elements';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ProfileFormValues } from './profileForm';

type FieldName = keyof ProfileFormValues;

export const fieldId = (name: string) => `edit-profile-${name}`;

interface ProfileTextFieldProps {
  name: FieldName;
  label: string;
  autoFocus?: boolean;
}

export function ProfileTextField({ name, label, autoFocus }: ProfileTextFieldProps) {
  const id = fieldId(name);

  return (
    <SettingsField label={label} htmlFor={id}>
      <Field name={name}>
        {({ input, meta }) => {
          const error =
            (meta.touched && meta.error) || (!meta.dirtySinceLastSubmit && meta.submitError);

          return (
            <>
              <Input
                {...input}
                id={id}
                autoFocus={autoFocus}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
              />
              {error && (
                <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </>
          );
        }}
      </Field>
    </SettingsField>
  );
}

export function ProfileCheckboxField({ name, label }: { name: FieldName; label: string }) {
  return (
    <Field name={name}>
      {({ input }) => (
        <Label weight="normal">
          <Checkbox
            checked={!!input.value}
            onCheckedChange={(checked) => input.onChange(checked)}
          />
          {label}
        </Label>
      )}
    </Field>
  );
}

interface ProfileSelectProps<T extends string | number> {
  id: string;
  label: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  children?: ReactNode;
}

export function ProfileSelect<T extends string | number>({
  id,
  label,
  options,
  value,
  onChange,
  placeholder,
  children,
}: ProfileSelectProps<T>) {
  return (
    <SettingsField label={label} htmlFor={id}>
      <Select
        items={options}
        value={value}
        onValueChange={(next) => next !== null && onChange(next as T)}
      >
        <SelectTrigger id={id} className="w-full">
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
      {children}
    </SettingsField>
  );
}
