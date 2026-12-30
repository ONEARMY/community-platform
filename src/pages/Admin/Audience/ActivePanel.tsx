import type { ActiveDetails, ActiveProfileTypeRow } from 'oa-shared';
import { formatShare } from 'src/pages/Admin/Notifications/notificationStats';
import { shortFormatNumber } from 'src/utils/helpers';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { audienceLabels } from './labels';
import { BarSection, PanelSection, SegmentPanel, StatTile } from './SegmentPanel';

const labels = audienceLabels.active;

const CONTRIBUTION_ORDER = [
  'comments',
  'questions',
  'projects',
  'research_updates',
  'remakes',
] as const satisfies (keyof ActiveDetails['contributions_by_type'])[];

interface ProfileTypeTableProps {
  rows: ActiveProfileTypeRow[];
  hasMessaging: boolean;
}

function ProfileTypeTable({ rows, hasMessaging }: ProfileTypeTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{labels.table.profileType}</TableHead>
          <TableHead>{labels.table.accounts}</TableHead>
          <TableHead>{labels.table.active}</TableHead>
          <TableHead>{labels.table.contributed}</TableHead>
          {hasMessaging && <TableHead>{labels.table.messaged}</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ profile_type_id, display_name, accounts, active, contributed, messaged }) => (
          <TableRow key={profile_type_id}>
            <TableCell variant="strong">{display_name}</TableCell>
            <TableCell>{shortFormatNumber(accounts)}</TableCell>
            <TableCell>{formatShare(active, accounts)}</TableCell>
            <TableCell>{formatShare(contributed, accounts)}</TableCell>
            {hasMessaging && <TableCell>{formatShare(messaged, accounts)}</TableCell>}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

interface IProps {
  details: ActiveDetails;
  hasMessaging: boolean;
  hasProfileTypes: boolean;
}

export function ActivePanel({ details, hasMessaging, hasProfileTypes }: IProps) {
  const { reasons, messages } = details;
  const reasonRows = [
    { label: labels.reasons.activeMemberProfile, total: reasons.active_member_profile },
    ...(hasProfileTypes
      ? [{ label: labels.reasons.otherProfileType, total: reasons.other_profile_type }]
      : []),
  ];
  const contributionRows = CONTRIBUTION_ORDER.map((key) => ({
    label: labels.contributions[key],
    total: details.contributions_by_type[key],
  }));
  const about = hasProfileTypes ? labels.aboutProfileTypes : labels.aboutMemberOnly;

  return (
    <SegmentPanel
      segment="active"
      groups={[{ heading: labels.reasonsHeading, rows: reasonRows }]}
      source={hasMessaging ? `${labels.source} ${labels.messagedSource}` : labels.source}
      {...about}
    >
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        <StatTile count={details.contributors} {...labels.contributors} />
        <StatTile count={details.other_actions_only} {...labels.otherActionsOnly} />
        {hasProfileTypes && <StatTile count={details.quiet_spaces} {...labels.quietSpaces} />}
      </div>

      {hasMessaging && (
        <PanelSection heading={audienceLabels.messagesHeading}>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
            <StatTile count={messages.sent} {...audienceLabels.sentMessage} />
            <StatTile count={messages.received} {...audienceLabels.receivedMessage} />
            <StatTile count={messages.both} {...labels.bothMessages} />
          </div>
        </PanelSection>
      )}

      {hasProfileTypes ? (
        <ProfileTypeTable rows={details.by_profile_type} hasMessaging={hasMessaging} />
      ) : (
        <BarSection
          segment="active"
          heading={labels.contributionsHeading}
          rows={contributionRows}
        />
      )}
    </SegmentPanel>
  );
}
