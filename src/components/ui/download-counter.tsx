import { shortFormatNumber } from 'src/utils/helpers';

export function DownloadCounter({ total }: { total?: number }) {
  return (
    <span className="text-xs text-muted-foreground" data-cy="file-download-counter">
      {shortFormatNumber(total || 0)}
      {total !== 1 ? ' downloads' : ' download'}
    </span>
  );
}
