import { observer } from 'mobx-react';
import { Link } from 'react-router';
import Check from '@/components/ui/icons/check.svg?react';
import { useNewMemberChecklist } from './useNewMemberChecklist';

export const NewMemberChecklistMenuItem = observer(({ onClose }: { onClose: () => void }) => {
  const { isAvailable, steps, completedCount, progress, reopen } = useNewMemberChecklist();

  if (!isAvailable) {
    return null;
  }

  const openChecklist = () => {
    reopen();
    onClose();
  };

  return (
    <Link
      to="/news"
      onClick={openChecklist}
      data-cy="menu-GetStarted"
      className="flex flex-col gap-2 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-foreground no-underline hover:bg-primary/20"
    >
      <span className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-bold">
          <Check className="size-5" aria-hidden="true" />
          Get started
        </span>
        <span className="text-xs text-muted-foreground">
          {`${completedCount} of ${steps.length} done`}
        </span>
      </span>
      <span aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-primary/30">
        <span className="block h-full bg-green" style={{ width: `${progress}%` }} />
      </span>
    </Link>
  );
});
