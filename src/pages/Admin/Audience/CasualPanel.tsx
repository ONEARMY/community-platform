import type { CasualDetails } from 'oa-shared';
import { formatCount } from './formatCount';
import { audienceLabels } from './labels';

const labels = audienceLabels.casual;

const LAST_ACTIVE_ORDER = [
  'days_91_to_180',
  'months_6_to_12',
  'over_12_months',
  'never',
] as const satisfies (keyof CasualDetails['last_active'])[];

const SUBHEADING = 'text-xs font-semibold uppercase tracking-wide text-muted-foreground';

const toBarWidth = (total: number, max: number) => `${max > 0 ? (total / max) * 100 : 0}%`;

interface BarRow {
  label: string;
  total: number;
}

function BarList({ rows }: { rows: BarRow[] }) {
  const max = Math.max(0, ...rows.map(({ total }) => total));

  return (
    <ul className="flex flex-col gap-3">
      {rows.map(({ label, total }) => (
        <li key={label} className="flex flex-col gap-1 text-sm">
          <span className="flex justify-between gap-2">
            <span>{label}</span>
            <span className="font-semibold">{formatCount(total)}</span>
          </span>
          <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-blue"
              style={{ width: toBarWidth(total, max) }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

interface StatTileProps {
  count: number;
  title: string;
  description: string;
}

function StatTile({ count, title, description }: StatTileProps) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg border p-3">
      <span className="text-2xl font-bold">{formatCount(count)}</span>
      <span className="text-sm font-semibold">{title}</span>
      <span className="text-xs text-muted-foreground">{description}</span>
    </div>
  );
}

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
    <div className="grid gap-3 md:grid-cols-5">
      <section className="flex flex-col gap-3 rounded-lg border bg-background p-4 md:col-span-2 md:self-start">
        <h3 className="text-sm font-semibold">{labels.whoHeading}</h3>
        <h4 className={SUBHEADING}>{labels.lastActiveHeading}</h4>
        <BarList rows={lastActiveRows} />
      </section>

      <section className="flex flex-col gap-4 rounded-lg border bg-background p-4 md:col-span-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold">{labels.aboutHeading}</h3>
          <p className="text-xs text-muted-foreground">{labels.aboutIntro}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          <StatTile count={details.visited_recently} {...labels.visitedRecently} />
          <StatTile count={details.signed_up_recently} {...labels.signedUpRecently} />
          <StatTile count={details.were_active_before} {...labels.wereActiveBefore} />
          <StatTile count={details.get_emails} {...labels.getEmails} />
        </div>

        <p className="rounded-lg bg-success/10 p-3 text-sm">{labels.tip}</p>

        {hasMessaging && (
          <div className="flex flex-col gap-2">
            <h4 className={SUBHEADING}>{labels.messagesHeading}</h4>
            <div className="grid grid-cols-2 gap-2">
              <StatTile count={0} {...labels.sentMessage} />
              <StatTile count={details.messages_received} {...labels.receivedMessage} />
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <h4 className={SUBHEADING}>{labels.yearJoinedHeading}</h4>
          <BarList rows={getYearRows(details.joined_by_year)} />
        </div>

        <p className="text-xs text-muted-foreground">{labels.source}</p>
      </section>
    </div>
  );
}
