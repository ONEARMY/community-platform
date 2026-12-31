import { observer } from 'mobx-react';
import { Link } from 'react-router';
import { cardVariants } from '@/components/ui/card';
import ArrowFullRight from '@/components/ui/icons/arrow-full-right.svg?react';
import { cn } from '@/lib/utils';
import { checklist } from './labels';
import { useNewMemberChecklist } from './useNewMemberChecklist';

export const NewMemberChecklistMenuItem = observer(({ onClose }: { onClose: () => void }) => {
  const { isAvailable, nextStep, progress } = useNewMemberChecklist();

  if (!isAvailable) {
    return null;
  }

  return (
    <Link
      to={nextStep?.href ?? '/news'}
      onClick={onClose}
      data-cy="menu-GetStarted"
      className={cn(
        cardVariants({ variant: 'flush' }),
        'overflow-hidden no-underline hover:bg-muted/50',
      )}
    >
      <span className="flex items-center justify-between gap-2 p-3">
        <span className="flex flex-col">
          <span className="font-heading text-base leading-tight">{checklist.title}</span>
          {nextStep && (
            <span className="text-xs text-muted-foreground">
              {`${checklist.nextStep}: ${nextStep.label}`}
            </span>
          )}
        </span>
        <ArrowFullRight className="size-4 flex-none text-muted-foreground" aria-hidden="true" />
      </span>
      <span aria-hidden="true" className="h-1 w-full bg-muted">
        <span className="block h-full bg-green" style={{ width: `${progress}%` }} />
      </span>
    </Link>
  );
});
