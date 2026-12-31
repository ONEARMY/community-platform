import { cn } from '@/lib/utils';
import { useUserPanel } from './UserPanel/UserPanelContext';

interface IProps {
  id: number | null | undefined;
  name: string | null | undefined;
  className?: string;
}

export function MemberName({ id, name, className }: IProps) {
  const { openProfileId, openUserPanel } = useUserPanel();
  const label = name || '-';

  if (!id) {
    return <span className={className}>{label}</span>;
  }

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={openProfileId === id}
      onClick={() => openUserPanel(id)}
      className={cn(
        'cursor-pointer text-left underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-current',
        className,
      )}
    >
      {label}
    </button>
  );
}
