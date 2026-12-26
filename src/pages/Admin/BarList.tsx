import { formatShare, percentage } from 'src/pages/Admin/Notifications/notificationStats';

interface IProps {
  items: { label: string; total: number }[];
  of: number;
}

export function BarList({ items, of }: IProps) {
  return (
    <ol className="flex flex-col gap-4 text-sm">
      {items.map(({ label, total }) => (
        <li key={label} className="flex flex-col gap-1">
          <span className="flex justify-between gap-2">
            <span>{label}</span>
            <span className="whitespace-nowrap text-muted-foreground">
              {formatShare(total, of)}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="block h-2 w-full overflow-hidden rounded-full bg-muted"
          >
            <span
              className="block h-full rounded-full bg-chart-1"
              style={{ width: `${percentage(total, of)}%` }}
            />
          </span>
        </li>
      ))}
    </ol>
  );
}
