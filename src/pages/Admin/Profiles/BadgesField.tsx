import type { AdminBadgeOption } from 'oa-shared';
import { useField } from 'react-final-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Close from '@/components/ui/icons/close.svg?react';
import { fieldId, ProfileSelect } from './fields';

interface IProps {
  options: AdminBadgeOption[];
}

export function BadgesField({ options }: IProps) {
  const { input } = useField<number[]>('badgeIds');
  const held = options.filter((option) => input.value.includes(option.id));
  const available = options.filter(
    (option) => !option.isSetByStripe && !input.value.includes(option.id),
  );

  return (
    <div className="flex flex-col gap-2">
      <ProfileSelect
        id={fieldId('badges')}
        label="Badges"
        placeholder={available.length > 0 ? 'Add a badge' : 'No more badges to add'}
        options={available.map((option) => ({ value: option.id, label: option.displayName }))}
        value={null}
        onChange={(id) => input.onChange([...input.value, id])}
      />
      {held.length > 0 && (
        <ul className="flex flex-wrap gap-1">
          {held.map((option) => (
            <li key={option.id}>
              {option.isSetByStripe ? (
                <Badge variant="muted">{option.displayName} (set by Stripe)</Badge>
              ) : (
                <Badge variant="outline">
                  {option.displayName}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${option.displayName}`}
                    onClick={() => input.onChange(input.value.filter((id) => id !== option.id))}
                  >
                    <Close />
                  </Button>
                </Badge>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
