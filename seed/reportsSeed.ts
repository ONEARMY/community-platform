import type {
  problem_report_notesScalars,
  problem_reportsScalars,
  profilesScalars,
} from '@snaplet/seed';

const _REPORTS_BASE = (tenant_id: string): Partial<problem_reportsScalars> => ({
  tenant_id,
  screenshots: [],
  closed_at: null,
  assignee_id: null,
  profile_id: null,
});

export const reportsSeed = (
  tenant_id: string,
  member: profilesScalars,
  admin: profilesScalars,
): Partial<problem_reportsScalars>[] => [
  {
    ..._REPORTS_BASE(tenant_id),
    created_at: '2026-12-21T09:20:00Z',
    email: 'visitor@example.com',
    reason: 'login',
    page: 'http://localhost:3000/sign-in',
    details: 'The log in page stays empty on my phone.',
  },
  {
    ..._REPORTS_BASE(tenant_id),
    created_at: '2026-12-19T14:45:00Z',
    email: `${member.username}@seed.com`,
    reason: 'content',
    page: 'http://localhost:3000/library',
    details: 'The link to the shredder plans is broken.',
    profile_id: member.id,
  },
  {
    ..._REPORTS_BASE(tenant_id),
    created_at: '2026-12-17T11:05:00Z',
    email: `${member.username}@seed.com`,
    reason: 'bug',
    page: 'http://localhost:3000/map',
    details: 'The map jumps back to the start when I zoom in.',
    profile_id: member.id,
    assignee_id: admin.id,
  },
  {
    ..._REPORTS_BASE(tenant_id),
    created_at: '2026-12-10T16:30:00Z',
    email: 'maker@example.com',
    reason: 'improvement',
    page: 'http://localhost:3000/questions',
    details: 'It would help to sort questions by the most recent answer.',
    assignee_id: admin.id,
    closed_at: '2026-12-12T10:00:00Z',
  },
  {
    ..._REPORTS_BASE(tenant_id),
    created_at: '2026-12-03T08:15:00Z',
    email: 'hello@example.com',
    reason: 'other',
    page: 'email',
    details: 'How do I stop getting these emails?',
    closed_at: '2026-12-03T12:40:00Z',
  },
];

const _NOTES: { reason: string; created_at: string; text: string }[] = [
  {
    reason: 'bug',
    created_at: '2026-12-17T13:00:00Z',
    text: 'I can see this in Firefox, but not in Chrome.',
  },
  {
    reason: 'bug',
    created_at: '2026-12-18T09:30:00Z',
    text: 'Asked them which browser they use.',
  },
  {
    reason: 'improvement',
    created_at: '2026-12-12T09:50:00Z',
    text: 'Added to our list of ideas.',
  },
];

export const reportNotesSeed = (
  tenant_id: string,
  reports: problem_reportsScalars[],
  admin: profilesScalars,
): Partial<problem_report_notesScalars>[] =>
  _NOTES.map(({ reason, ...note }) => ({
    ...note,
    tenant_id,
    report_id: reports.find((report) => report.reason === reason)?.id,
    profile_id: admin.id,
  }));
