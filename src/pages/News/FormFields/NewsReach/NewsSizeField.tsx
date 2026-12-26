import { type EmailReach, emailGuideReachNames } from 'oa-shared';
import { useField } from 'react-final-form';
import Check from '@/components/ui/icons/check.svg?react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { fields } from '../../labels';
import { UpdateSizeMarker } from '../../UpdateSizeMarker';

const LABEL_ID = 'news-size-label';
const ERROR_ID = 'news-size-error';

const SIZES: { reach: EmailReach; description: string }[] = [
  { reach: 'none', description: 'Just post it, no email sent' },
  { reach: 'all', description: 'For readers on All updates' },
  { reach: 'important', description: 'For everyone, the high-level news' },
];

export function NewsSizeField({ disabled }: { disabled: boolean }) {
  const { input, meta } = useField<EmailReach | null>('contentReach', { allowNull: true });
  const error = meta.touched && meta.error;

  return (
    <div className="flex flex-col gap-2">
      <span id={LABEL_ID} className="font-heading text-base">
        {fields.contentReach.title} *
      </span>
      <ToggleGroup<EmailReach>
        variant="primary"
        size="choice"
        value={input.value ? [input.value] : []}
        onValueChange={([value]) => value && input.onChange(value)}
        disabled={disabled}
        aria-labelledby={LABEL_ID}
        aria-describedby={error ? ERROR_ID : undefined}
        className="w-full items-stretch"
      >
        {SIZES.map(({ reach, description }) => (
          <ToggleGroupItem key={reach} value={reach}>
            <UpdateSizeMarker reach={reach} />
            {input.value === reach && (
              <Check className="absolute top-2 right-2 size-3" aria-hidden="true" />
            )}
            {emailGuideReachNames[reach]}
            <span className="text-xs font-normal">{description}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {error && (
        <p id={ERROR_ID} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
