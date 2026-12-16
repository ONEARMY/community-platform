import type { UserVisitorPreferencePolicy } from 'oa-shared';

export const visitorDisplayData = new Map<
  UserVisitorPreferencePolicy,
  { label: string; default: string }
>([
  [
    'open',
    {
      label: 'Open to visitors',
      default: 'This space welcomes visitors.',
    },
  ],
  [
    'appointment',
    {
      label: 'Visitors after appointment',
      default:
        'This space prefers an appointment before visiting it. See their contact options, or get in touch directly!',
    },
  ],
  [
    'closed',
    {
      label: 'Visits currently not possible',
      default: 'It is not possible to come and visit this space.',
    },
  ],
]);
