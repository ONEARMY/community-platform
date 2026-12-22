import type { Moderation } from 'oa-shared';
import { ModerationRecord } from 'oa-shared';
import { MODERATION_BADGE_VARIANTS } from 'src/utils/moderation';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { adminLabels } from './labels';

export function ModerationBadge({ status }: { status: Moderation }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<span tabIndex={0} />} className="inline-flex rounded-full">
        <Badge variant={MODERATION_BADGE_VARIANTS[status]}>
          <span className="normal-case">{ModerationRecord[status]}</span>
        </Badge>
      </TooltipTrigger>
      <TooltipContent>{adminLabels.moderationMeanings[status]}</TooltipContent>
    </Tooltip>
  );
}
