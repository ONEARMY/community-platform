import {
  type EmailGuideAudience,
  type EmailGuideCell,
  emailGuide,
  emailGuideLabels,
  emailGuideLegend,
  emailGuideQuestions,
  emailGuideReachNames,
  emailGuideReaders,
} from 'oa-shared';
import type { ComponentType, SVGProps } from 'react';
import Contact from '@/components/ui/icons/contact.svg?react';
import Eye from '@/components/ui/icons/eye.svg?react';
import Lock from '@/components/ui/icons/lock.svg?react';
import Notifications from '@/components/ui/icons/notifications.svg?react';
import { cn } from '@/lib/utils';
import { UpdateSizeMarker } from './UpdateSizeMarker';

const AUDIENCE_ICONS: Record<EmailGuideAudience, ComponentType<SVGProps<SVGSVGElement>>> = {
  email: Contact,
  notification: Notifications,
  read: Eye,
  preview: Lock,
};

const AUDIENCES = Object.keys(emailGuideLegend) as EmailGuideAudience[];

const REACH_STEPS = [1, 2, 3, 4];

function AudienceIcon({ type }: { type: EmailGuideAudience }) {
  const Icon = AUDIENCE_ICONS[type];

  return <Icon className="size-4 shrink-0" aria-hidden="true" />;
}

function ReachBar({ reach }: { reach: number }) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span>{emailGuideLabels.emailReach}</span>
      <span
        role="img"
        aria-label={`${reach} of ${REACH_STEPS.length}`}
        className="flex flex-1 gap-1"
      >
        {REACH_STEPS.map((step) => (
          <span
            key={step}
            className={cn(
              'h-2 max-w-8 flex-1 rounded-full border border-outline',
              step <= reach && 'bg-outline',
            )}
          />
        ))}
      </span>
    </div>
  );
}

function GuideCell({ title, cell }: { title: string; cell: EmailGuideCell }) {
  return (
    <td className="relative block border-t p-3 align-top @xl:table-cell @xl:border-l @xl:pb-10">
      <div className="flex flex-col gap-3">
        <p className="font-semibold @xl:hidden">{title}</p>
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted-foreground">{emailGuideLabels.typicalPosts}</p>
          <p>{cell.typicalPosts}</p>
          {cell.goal && (
            <p className="font-medium text-success-foreground">
              {emailGuideLabels.goal}: {cell.goal}
            </p>
          )}
        </div>
        <ul className="flex flex-col gap-1">
          {AUDIENCES.filter((type) => cell[type]).map((type) => (
            <li key={type} className="flex items-start gap-2">
              <AudienceIcon type={type} />
              <span>
                <span className="sr-only">{emailGuideLegend[type]}: </span>
                {cell[type]}
              </span>
            </li>
          ))}
        </ul>
        <div className="@xl:absolute @xl:inset-x-3 @xl:bottom-3">
          <ReachBar reach={cell.reach} />
        </div>
      </div>
    </td>
  );
}

export function EmailGuide() {
  return (
    <div className="@container flex flex-col gap-4 text-sm">
      <div className="overflow-hidden rounded-card border">
        <table className="block w-full text-left @xl:table @xl:table-fixed">
          <thead className="hidden bg-muted @xl:table-header-group">
            <tr>
              <td className="w-1/4 p-3 text-xs text-muted-foreground">
                <span className="block text-right">
                  {emailGuideQuestions.readers}
                  <span aria-hidden="true">&nbsp;→</span>
                </span>
                <span className="block">
                  {emailGuideQuestions.reach}
                  <span aria-hidden="true">&nbsp;↓</span>
                </span>
              </td>
              {Object.entries(emailGuideReaders).map(([readers, label]) => (
                <th key={readers} scope="col" className="border-l p-3 font-semibold">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block @xl:table-row-group">
            {emailGuide.map(({ reach, description, members, everyone }) => (
              <tr key={reach} className="block border-t first:border-t-0 @xl:table-row">
                <th
                  scope="row"
                  className="block bg-muted p-3 align-top font-normal @xl:table-cell @xl:border-t"
                >
                  <UpdateSizeMarker reach={reach} />
                  <span className="mt-2 block font-heading text-base">
                    {emailGuideReachNames[reach]}
                  </span>
                  <span className="block text-muted-foreground">{description}</span>
                </th>
                <GuideCell title={emailGuideReaders.members} cell={members} />
                <GuideCell title={emailGuideReaders.everyone} cell={everyone} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-muted-foreground">
        {AUDIENCES.map((type) => (
          <li key={type} className="flex items-start gap-2">
            <AudienceIcon type={type} />
            {emailGuideLegend[type]}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground">{emailGuideLabels.note}</p>
    </div>
  );
}
