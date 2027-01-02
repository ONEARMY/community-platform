import type { FocusEvent } from 'react';
import { CharacterCount } from '@/components/ui/character-count';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import { applyInputModifiers, type InputModifiers } from './inputModifiers';
import type { FieldProps } from './types';

interface Props extends FieldProps {
  maxLength?: number;
  minLength?: number;
  modifiers?: InputModifiers;
  showCharacterCount?: boolean;
}

export const TextareaField = ({
  input,
  meta,
  className,
  maxLength,
  minLength,
  modifiers,
  showCharacterCount,
  ...rest
}: Props) => {
  const showError = meta.error && meta.touched;
  const currentLength = input.value?.length ?? 0;

  const handleBlur = (event: FocusEvent<HTMLTextAreaElement>) => {
    if (modifiers) {
      input.onChange(applyInputModifiers(event.target.value, modifiers));
    }
    input.onBlur(event);
  };

  return (
    <div className="flex flex-col gap-1">
      {showError && <p className="text-sm text-destructive">{meta.error}</p>}
      <Textarea
        {...input}
        {...rest}
        maxLength={maxLength}
        minLength={minLength}
        onBlur={handleBlur}
        aria-invalid={showError}
        className={cn(className)}
      />
      {showCharacterCount && maxLength && (
        <CharacterCount current={currentLength} min={minLength} max={maxLength} />
      )}
    </div>
  );
};
