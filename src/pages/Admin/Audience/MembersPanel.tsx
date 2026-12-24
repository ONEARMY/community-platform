import type { MembersDetails } from 'oa-shared';
import { audienceLabels } from './labels';
import { BarSection, PanelSection, SegmentPanel, StatTile } from './SegmentPanel';

const labels = audienceLabels.members;

const STATUS_ORDER = [
  'active',
  'pause_planned',
  'paused',
  'set_to_end',
] as const satisfies (keyof MembersDetails['by_status'])[];

const NO_USERNAME_ORDER = [
  'under_1_week',
  'weeks_1_to_4',
  'months_1_to_3',
  'over_3_months',
] as const satisfies (keyof MembersDetails['no_username_by_time'])[];

interface IProps {
  details: MembersDetails;
  hasMessaging: boolean;
}

export function MembersPanel({ details, hasMessaging }: IProps) {
  const statusRows = STATUS_ORDER.map((key) => ({
    label: labels.status[key],
    total: details.by_status[key],
  }));
  const tierRows = details.by_tier.map(({ display_name, total }) => ({
    label: display_name,
    total,
  }));
  const noUsernameRows = NO_USERNAME_ORDER.map((key) => ({
    label: labels.noUsernameByTime[key],
    total: details.no_username_by_time[key],
  }));

  return (
    <SegmentPanel
      segment="members"
      groups={[
        { heading: labels.statusHeading, rows: statusRows },
        { heading: labels.tierHeading, rows: tierRows },
      ]}
      heading={labels.aboutHeading}
      intro={labels.aboutIntro}
      source={labels.source}
    >
      <div className="grid grid-cols-2 gap-2">
        <StatTile count={details.signup.complete} {...labels.signupComplete} />
        <StatTile count={details.signup.no_username} {...labels.noUsername} />
      </div>

      {hasMessaging && (
        <PanelSection heading={audienceLabels.messagesHeading}>
          <div className="grid grid-cols-2 gap-2">
            <StatTile count={details.messages.sent} {...audienceLabels.sentMessage} />
            <StatTile count={details.messages.received} {...audienceLabels.receivedMessage} />
          </div>
        </PanelSection>
      )}

      <BarSection segment="members" heading={labels.noUsernameHeading} rows={noUsernameRows} />
    </SegmentPanel>
  );
}
