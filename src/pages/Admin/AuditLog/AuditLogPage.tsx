import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { MODERATION_BADGE_VARIANTS } from 'src/utils/moderation';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePageHref } from '@/hooks/use-page-href';
import type { AuditChange, AuditValue } from './auditChanges';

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
  search: string | null;
  filteredProfile: AuditProfile | null;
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

function ChangeValue({ value, isOld }: { value: AuditValue; isOld?: boolean }) {
  if (value.status) {
    return <Badge variant={MODERATION_BADGE_VARIANTS[value.status]}>{value.text}</Badge>;
  }

  if (!value.text) {
    return <span className="text-muted-foreground italic">None</span>;
  }

  return <span className={isOld ? 'text-muted-foreground' : undefined}>{value.text}</span>;
}

export function AuditLogPage({ entries, page, totalPages, search, filteredProfile }: IProps) {
  const getPageHref = usePageHref();
  const [, setSearchParams] = useSearchParams();

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    setSearchParams(q ? { q } : {});
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold">Audit log</h1>
          <p className="text-sm text-muted-foreground">
            Changes to profile status, feedback, type and roles. Newest first. Times are in UTC.
          </p>
        </div>
        <form role="search" onSubmit={handleSearch}>
          <Input
            key={search}
            name="q"
            type="search"
            defaultValue={search ?? ''}
            placeholder="Search name or username"
            aria-label="Search audit log by profile"
            className="w-56"
          />
        </form>
      </div>

      {filteredProfile && (
        <p className="text-sm">
          Changes to and by <ProfileName profile={filteredProfile} fallback="this profile" />.{' '}
          <Link to="/admin/audit-log" className="underline">
            Show all changes
          </Link>
        </p>
      )}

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
                {search || filteredProfile ? 'No changes found.' : 'No changes logged yet.'}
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
                  <dl className="flex max-w-lg flex-col gap-1.5">
                    {entry.changes.map((change) => (
                      <div key={change.field} className="flex items-center gap-3">
                        <dt className="w-20 shrink-0 text-muted-foreground">{change.field}</dt>
                        <dd className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <ChangeValue value={change.from} isOld />
                          <span aria-hidden className="text-muted-foreground">
                            →
                          </span>
                          <span className="sr-only">to</span>
                          <ChangeValue value={change.to} />
                        </dd>
                      </div>
                    ))}
                  </dl>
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

      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
    </div>
  );
}
