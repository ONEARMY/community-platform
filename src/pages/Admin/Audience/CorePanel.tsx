import { differenceInDays, formatDistanceToNow } from 'date-fns';
import { AUDIENCE_ACTIVE_WINDOW_DAYS, type CoreAccount, type CoreDetails } from 'oa-shared';
import { MemberName } from 'src/pages/Admin/MemberName';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { audienceLabels } from './labels';
import { SegmentPanel } from './SegmentPanel';

const labels = audienceLabels.core;

const ROLE_ORDER = [
  'admin',
  'editor',
  'moderator',
  'beta_tester',
] as const satisfies (keyof CoreDetails['by_role'])[];

const ROLE_NAMES: Record<string, string> = {
  admin: labels.roles.admin,
  editor: labels.roles.editor,
  moderator: labels.roles.moderator,
  'beta-tester': labels.roles.beta_tester,
};

const isLongInactive = (lastActive: string | null) =>
  !lastActive || differenceInDays(new Date(), lastActive) > AUDIENCE_ACTIVE_WINDOW_DAYS;

function LastActive({ lastActive }: { lastActive: CoreAccount['last_active'] }) {
  return (
    <span className={cn(isLongInactive(lastActive) && 'font-semibold text-warning-foreground')}>
      {lastActive ? formatDistanceToNow(lastActive, { addSuffix: true }) : labels.never}
    </span>
  );
}

export function CorePanel({ details }: { details: CoreDetails }) {
  const roleRows = ROLE_ORDER.map((key) => ({
    label: labels.roles[key],
    total: details.by_role[key],
  }));

  return (
    <SegmentPanel
      segment="core"
      groups={[{ heading: labels.rolesHeading, rows: roleRows }]}
      heading={labels.aboutHeading}
      intro={labels.aboutIntro}
      source={labels.source}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{labels.table.name}</TableHead>
            <TableHead>{labels.table.role}</TableHead>
            <TableHead>{labels.table.lastActive}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {details.accounts.map((account) => (
            <TableRow key={account.profile_id}>
              <TableCell variant="strong">
                <MemberName
                  id={account.profile_id}
                  name={account.display_name || account.username}
                />
              </TableCell>
              <TableCell>
                {account.roles.map((role) => ROLE_NAMES[role] ?? role).join(', ')}
              </TableCell>
              <TableCell>
                <LastActive lastActive={account.last_active} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SegmentPanel>
  );
}
