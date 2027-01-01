import {
  type ActiveDetails,
  AUDIENCE_ACTIVE_WINDOW_DAYS,
  AUDIENCE_SEGMENT_ORDER,
  type AudienceSegment,
  type AudienceSummary,
  type CasualDetails,
  type CoreDetails,
  type MembersDetails,
} from 'oa-shared';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { shortFormatNumber } from 'src/utils/helpers';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ActivePanel } from './ActivePanel';
import { CasualPanel } from './CasualPanel';
import { CorePanel } from './CorePanel';
import { audienceLabels } from './labels';
import { MembersPanel } from './MembersPanel';
import { SEGMENT_COLOURS } from './segmentColours';

const toShare = (count: number, total: number) => (total > 0 ? (count / total) * 100 : 0);

const getShareLabel = (count: number, total: number) => {
  const percent = Math.round(toShare(count, total) * 10) / 10;
  return count > 0 && percent === 0
    ? audienceLabels.shareUnderTenthPercent
    : audienceLabels.share(`${percent}%`);
};

const getRule = (segment: AudienceSegment, summary: AudienceSummary) => {
  const { has_members, has_profile_types } = summary;
  const rules = audienceLabels.segmentRules;
  const notPaying = has_members ? audienceLabels.notPaying : '';
  if (segment === 'active') {
    return (
      notPaying + (has_profile_types ? rules.active.withProfileTypes : rules.active.memberOnly)
    );
  }
  if (segment === 'casual') {
    return (
      notPaying + (has_profile_types ? rules.casual.withProfileTypes : rules.casual.memberOnly)
    );
  }
  return rules[segment];
};

interface IProps {
  summary: AudienceSummary;
  activeDetails?: ActiveDetails;
  casualDetails?: CasualDetails;
  coreDetails?: CoreDetails;
  membersDetails?: MembersDetails;
}

export function AudiencePage({
  summary,
  activeDetails,
  casualDetails,
  coreDetails,
  membersDetails,
}: IProps) {
  const { total } = summary;
  const inRuleOrder = [...summary.segments].sort(
    (a, b) => AUDIENCE_SEGMENT_ORDER.indexOf(a.segment) - AUDIENCE_SEGMENT_ORDER.indexOf(b.segment),
  );
  const segments = [...inRuleOrder].reverse();
  const defaultSegment = segments.some(({ segment }) => segment === 'active')
    ? 'active'
    : segments[0]?.segment;

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader title={audienceLabels.title} description={audienceLabels.intro} />

      <section className="flex flex-col gap-2 rounded-lg border p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold">
            {audienceLabels.allAccounts(shortFormatNumber(total))}
          </h2>
          <span className="text-xs text-muted-foreground">{audienceLabels.coreNote}</span>
        </div>
        <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-md" aria-hidden="true">
          {segments.map(({ segment, count }) => (
            <div
              key={segment}
              className={SEGMENT_COLOURS[segment]}
              style={{ width: `${Math.max(0.6, toShare(count, total))}%` }}
            />
          ))}
        </div>
      </section>

      <p className="text-xs text-muted-foreground">{audienceLabels.chooseSegment}</p>

      <Tabs defaultValue={defaultSegment}>
        <TabsList variant="outline" aria-label={audienceLabels.segmentTabs}>
          {segments.map(({ segment, count }) => (
            <TabsTrigger key={segment} value={segment}>
              <span className="flex flex-col items-start gap-1 text-left">
                <span className="flex items-center gap-2 text-sm">
                  <span
                    className={`size-2.5 shrink-0 rounded-sm ${SEGMENT_COLOURS[segment]}`}
                    aria-hidden="true"
                  />
                  {audienceLabels.segmentNames[segment]}
                </span>
                <span className="text-3xl font-bold">{shortFormatNumber(count)}</span>
                <span className="text-xs text-muted-foreground">{getShareLabel(count, total)}</span>
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {segments.map(({ segment }) => (
          <TabsContent key={segment} value={segment}>
            <div className="flex flex-col gap-2 rounded-lg bg-softblue p-4">
              <h2 className="text-base font-semibold">{audienceLabels.segmentNames[segment]}</h2>
              <div className="flex flex-wrap items-start gap-2 text-sm">
                <span className="rounded-sm border bg-background px-2 py-0.5 text-xs font-semibold">
                  {audienceLabels.rule(
                    inRuleOrder.findIndex((s) => s.segment === segment) + 1,
                    inRuleOrder.length,
                  )}
                </span>
                <span>
                  {getRule(segment, summary)}{' '}
                  <span className="text-muted-foreground">{audienceLabels.ruleSuffix}</span>
                </span>
              </div>
              {segment === 'core' && coreDetails && <CorePanel details={coreDetails} />}
              {segment === 'members' && membersDetails && (
                <MembersPanel details={membersDetails} hasMessaging={summary.has_messaging} />
              )}
              {segment === 'active' && activeDetails && (
                <ActivePanel
                  details={activeDetails}
                  hasMessaging={summary.has_messaging}
                  hasProfileTypes={summary.has_profile_types}
                />
              )}
              {segment === 'casual' && casualDetails && (
                <CasualPanel details={casualDetails} hasMessaging={summary.has_messaging} />
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <footer className="flex flex-col gap-3 border-t pt-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold">{audienceLabels.activeHeading}</h2>
          <p className="text-sm text-muted-foreground">
            “Active” means the profile’s last active date (<code>profiles.last_active</code>) is
            within {AUDIENCE_ACTIVE_WINDOW_DAYS} days. It’s kept separately for each community, and
            only the latest date is stored. Just visiting doesn’t count: that’s recorded separately
            as <code>profiles.last_visited</code>.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {audienceLabels.activeGroups.map(({ title, items }) => (
            <section key={title} className="flex flex-col gap-2 rounded-lg border p-4">
              <h3 className="text-sm font-semibold">{title}</h3>
              <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </footer>
    </div>
  );
}
