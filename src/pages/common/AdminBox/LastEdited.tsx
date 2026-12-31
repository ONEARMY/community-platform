import { formatDistanceToNow } from 'date-fns';

export interface Edit {
  at: string;
  by: { username: string | null; displayName: string | null } | null;
}

export function LastEdited({ at, by }: Edit) {
  const name = by?.displayName || by?.username;

  return (
    <p className="text-sm" data-cy="last-edited">
      Last edited{' '}
      <time dateTime={at}>{formatDistanceToNow(new Date(at), { addSuffix: true })}</time>
      {name && ` by ${name}`}
    </p>
  );
}
