import type { AudienceSegment } from 'oa-shared';

export const SEGMENT_COLOURS: Record<AudienceSegment, string> = {
  core: 'bg-grey',
  members: 'bg-info',
  active: 'bg-warning',
  casual: 'bg-blue',
};
