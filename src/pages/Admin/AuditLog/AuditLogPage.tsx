import { Link } from 'react-router';
import { AdminPagination } from 'src/pages/Admin/AdminPagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { AuditChange } from './auditChanges';

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

const VIA_LABELS: Record<string, string> = {
  authenticated: 'App',
  service_role: 'Service key',
};

export interface AuditProfile {
  username: string | null;
  displayName: string;
}

export interface AuditEntry {
  id: number;
  createdAt: string;
  recordId: number;
  profile: AuditProfile | null;
  changes: AuditChange[];
  changedBy: AuditProfile | null;
  changedVia: string;
}

interface IProps {
  entries: AuditEntry[];
  page: number;
  totalPages: number;
}

function ProfileName({ profile, fallback }: { profile: AuditProfile | null; fallback: string }) {
  const name = profile?.displayName || profile?.username || fallback;

  if (!profile?.username) {
    return <span>{name}</span>;
  }

  return (
    <Link to={`/u/${profile.username}`} className="font-medium hover:underline">
      {name}
    </Link>
  );
}

export function AuditLogPage({ entries, page, totalPages }: IProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold">Audit log</h1>
        <p className="text-sm text-muted-foreground">
          Changes to profile status, feedback, type and roles. Newest first. Times are in UTC.
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Profile</TableHead>
            <TableHead>Changes</TableHead>
            <TableHead>Changed by</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} variant="muted" className="h-24 text-center">
                No changes logged yet.
              </TableCell>
            </TableRow>
          ) : (
            entries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell variant="muted" className="whitespace-nowrap">
                  {DATE_TIME_FORMAT.format(new Date(entry.createdAt))}
                </TableCell>
                <TableCell>
                  <ProfileName profile={entry.profile} fallback={`Profile ${entry.recordId}`} />
                </TableCell>
                <TableCell>
                  <ul className="flex flex-col gap-1">
                    {entry.changes.map((change) => (
                      <li key={change.field} className="max-w-md">
                        <span className="font-medium">{change.field}:</span> {change.from}{' '}
                        <span aria-hidden>→</span>
                        <span className="sr-only">to</span> {change.to}
                      </li>
                    ))}
                  </ul>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    {entry.changedBy ? (
                      <ProfileName profile={entry.changedBy} fallback="Unknown user" />
                    ) : (
                      <span>-</span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {VIA_LABELS[entry.changedVia] ?? `Database (${entry.changedVia})`}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <AdminPagination page={page} totalPages={totalPages} />
    </div>
  );
}
