import { AUDIENCE_SEGMENT_ORDER, type AudienceSegment, type AudienceSummary } from 'oa-shared';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { audienceLabels } from './labels';

const NUMBER_FORMAT = new Intl.NumberFormat('en-GB');

const SEGMENT_COLOURS: Record<AudienceSegment, string> = {
  core: 'bg-blue',
  members: 'bg-primary',
  active: 'bg-green',
  casual: 'bg-grey',
};

const toShare = (count: number, total: number) => (total > 0 ? (count / total) * 100 : 0);

const getShareLabel = (count: number, total: number) => {
  const percent = Math.round(toShare(count, total));
  return count > 0 && percent === 0
    ? audienceLabels.shareUnderOnePercent
    : audienceLabels.share(percent);
};

const getActiveRule = ({ has_members, has_profile_types }: AudienceSummary) => {
  const rules = audienceLabels.segmentRules.active;
  if (has_members) {
    return has_profile_types ? rules.withProfileTypes : rules.memberOnly;
  }
  return has_profile_types ? rules.withoutMembers : rules.withoutMembersMemberOnly;
};

const getRule = (segment: AudienceSegment, summary: AudienceSummary) =>
  segment === 'active' ? getActiveRule(summary) : audienceLabels.segmentRules[segment];

interface IProps {
  summary: AudienceSummary;
}

export function AudiencePage({ summary }: IProps) {
  const { total } = summary;
  const segments = [...summary.segments].sort(
    (a, b) => AUDIENCE_SEGMENT_ORDER.indexOf(a.segment) - AUDIENCE_SEGMENT_ORDER.indexOf(b.segment),
  );

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold">{audienceLabels.title}</h1>

      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold">{audienceLabels.allAccounts}</h2>
          <span className="text-sm text-muted-foreground">{NUMBER_FORMAT.format(total)}</span>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
          {segments.map(({ segment, count }) => (
            <div
              key={segment}
              className={SEGMENT_COLOURS[segment]}
              style={{ width: `${toShare(count, total)}%` }}
            />
          ))}
        </div>
      </section>

      <Tabs defaultValue={segments[0]?.segment}>
        <TabsList variant="outline" aria-label={audienceLabels.segmentTabs}>
          {segments.map(({ segment, count }) => (
            <TabsTrigger key={segment} value={segment}>
              <span className="flex flex-col items-start gap-1 text-left">
                <span className="flex items-center gap-2 text-sm">
                  <span
                    className={`size-2.5 shrink-0 rounded-full ${SEGMENT_COLOURS[segment]}`}
                    aria-hidden="true"
                  />
                  {audienceLabels.segmentNames[segment]}
                </span>
                <span className="text-xl">{NUMBER_FORMAT.format(count)}</span>
                <span className="text-xs text-muted-foreground">{getShareLabel(count, total)}</span>
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {segments.map(({ segment }, index) => (
          <TabsContent key={segment} value={segment}>
            <div className="flex flex-col gap-1 rounded-lg bg-softblue p-4">
              <span className="text-xs text-muted-foreground">
                {audienceLabels.rule(index + 1, segments.length)}
              </span>
              <p className="text-sm">{getRule(segment, summary)}</p>
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <footer className="flex flex-col gap-1 text-sm">
        <h2 className="font-semibold">{audienceLabels.activeHeading}</h2>
        <p className="text-muted-foreground">{audienceLabels.activeBody}</p>
      </footer>
    </div>
  );
}
