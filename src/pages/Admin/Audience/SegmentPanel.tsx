import type { AudienceSegment } from 'oa-shared';
import type { ReactNode } from 'react';
import { shortFormatNumber } from 'src/utils/helpers';
import { cn } from '@/lib/utils';
import { audienceLabels } from './labels';
import { SEGMENT_COLOURS } from './segmentColours';

const toBarWidth = (total: number, max: number) => `${max > 0 ? (total / max) * 100 : 0}%`;

export interface BarRow {
  label: string;
  total: number;
}

interface BarSectionProps {
  segment: AudienceSegment;
  heading: string;
  rows: BarRow[];
}

export function BarSection({ segment, heading, rows }: BarSectionProps) {
  const max = Math.max(0, ...rows.map(({ total }) => total));

  return (
    <PanelSection heading={heading}>
      <ul className="flex flex-col gap-3">
        {rows.map(({ label, total }) => (
          <li key={label} className="flex flex-col gap-1 text-sm">
            <span className="flex justify-between gap-2">
              <span>{label}</span>
              <span className="font-semibold">{shortFormatNumber(total)}</span>
            </span>
            <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <span
                className={cn('block h-full rounded-full', SEGMENT_COLOURS[segment])}
                style={{ width: toBarWidth(total, max) }}
              />
            </span>
          </li>
        ))}
      </ul>
    </PanelSection>
  );
}

export function PanelSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {heading}
      </h4>
      {children}
    </div>
  );
}

interface StatTileProps {
  count: number;
  title: string;
  description: string;
}

export function StatTile({ count, title, description }: StatTileProps) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg border p-3">
      <span className="text-2xl font-bold">{shortFormatNumber(count)}</span>
      <span className="text-sm font-semibold">{title}</span>
      <span className="text-xs text-muted-foreground">{description}</span>
    </div>
  );
}

interface IProps {
  segment: AudienceSegment;
  groups: Omit<BarSectionProps, 'segment'>[];
  heading: string;
  intro: string;
  source: string;
  children: ReactNode;
}

export function SegmentPanel({ segment, groups, heading, intro, source, children }: IProps) {
  return (
    <div className="grid gap-3 md:grid-cols-5">
      <section className="flex min-w-0 flex-col gap-4 rounded-lg border bg-background p-4 md:col-span-2 md:self-start">
        <h3 className="text-sm font-semibold">{audienceLabels.whoHeading}</h3>
        {groups.map((group) => (
          <BarSection key={group.heading} segment={segment} {...group} />
        ))}
      </section>

      <section className="flex min-w-0 flex-col gap-4 rounded-lg border bg-background p-4 md:col-span-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold">{heading}</h3>
          <p className="text-xs text-muted-foreground">{intro}</p>
        </div>
        {children}
        <p className="text-xs text-muted-foreground">{source}</p>
      </section>
    </div>
  );
}
