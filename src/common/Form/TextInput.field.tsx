import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { type FocusEvent, useState } from 'react';
import { CharacterCount } from '@/components/ui/character-count';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { applyInputModifiers, type InputModifiers } from './inputModifiers';
import type { FieldProps } from './types';

interface Props extends FieldProps {
  maxLength?: number;
  minLength?: number;
  modifiers?: InputModifiers;
  showCharacterCount?: boolean;
}

export const TextInputField = ({
  input,
  meta,
  className,
  maxLength,
  minLength,
  modifiers,
  showCharacterCount,
  ...rest
}: Props) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPassword = input.type === 'password';
  const showError = Boolean(meta.error && meta.touched);
  const currentLength = input.value?.length ?? 0;

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    if (modifiers) {
      input.onChange(applyInputModifiers(event.target.value, modifiers));
    }
    input.onBlur(event);
  };

  return (
    <div className="flex w-full flex-col gap-1">
      {showError && <p className="text-sm text-destructive">{meta.error}</p>}
      <div className="relative flex items-center">
        <Input
          {...input}
          {...rest}
          maxLength={maxLength}
          minLength={minLength}
          onBlur={handleBlur}
          type={isPassword ? (isPasswordVisible ? 'text' : 'password') : input.type}
          aria-invalid={showError}
          // oxlint-disable-next-line shadcn/no-restyle
          className={cn(isPassword && 'pr-8', className)}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            className="absolute right-2.5 text-muted-foreground hover:text-foreground"
            aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
          >
            {isPasswordVisible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
          </button>
        )}
      </div>
      {showCharacterCount && maxLength && (
        <CharacterCount current={currentLength} min={minLength} max={maxLength} />
      )}
    </div>
  );
};
