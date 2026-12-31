import type { CasualDetails } from 'oa-shared';
import { audienceLabels } from './labels';
import { type BarRow, BarSection, PanelSection, SegmentPanel, StatTile } from './SegmentPanel';

const labels = audienceLabels.casual;

const LAST_ACTIVE_ORDER = [
  'days_91_to_180',
  'months_6_to_12',
  'over_12_months',
  'never',
] as const satisfies (keyof CasualDetails['last_active'])[];

const getYearRows = (joinedByYear: CasualDetails['joined_by_year']): BarRow[] => {
  const oldestYear = Math.min(...joinedByYear.map(({ year }) => year));

  return [...joinedByYear]
    .sort((a, b) => b.year - a.year)
    .map(({ year, total }) => ({
      label: year === oldestYear ? labels.yearOrEarlier(year) : String(year),
      total,
    }));
};

interface IProps {
  details: CasualDetails;
  hasMessaging: boolean;
}

export function CasualPanel({ details, hasMessaging }: IProps) {
  const lastActiveRows = LAST_ACTIVE_ORDER.map((key) => ({
    label: labels.lastActive[key],
    total: details.last_active[key],
  }));

  return (
    <SegmentPanel
      segment="casual"
      groups={[{ heading: labels.lastActiveHeading, rows: lastActiveRows }]}
      heading={labels.aboutHeading}
      intro={labels.aboutIntro}
      source={labels.source}
    >
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        <StatTile count={details.visited_recently} {...labels.visitedRecently} />
        <StatTile count={details.signed_up_recently} {...labels.signedUpRecently} />
        <StatTile count={details.were_active_before} {...labels.wereActiveBefore} />
        <StatTile count={details.get_emails} {...labels.getEmails} />
      </div>

      <p className="rounded-lg bg-success/10 p-3 text-sm">{labels.tip}</p>

      {hasMessaging && (
        <PanelSection heading={audienceLabels.messagesHeading}>
          <div className="grid grid-cols-2 gap-2">
            <StatTile count={0} {...labels.sentMessage} />
            <StatTile count={details.messages_received} {...labels.receivedMessage} />
          </div>
        </PanelSection>
      )}

      <BarSection
        segment="casual"
        heading={labels.yearJoinedHeading}
        rows={getYearRows(details.joined_by_year)}
      />
    </SegmentPanel>
  );
}
