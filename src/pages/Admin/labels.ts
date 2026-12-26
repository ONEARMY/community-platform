import type { Moderation } from 'oa-shared';

export const adminLabels = {
  loadError: 'We could not load this page. Refresh the page to try again.',
  loadingPage: 'Loading page',
  guides: 'Guides for Admins',
  viewOnly: 'View only',
  moderationMeanings: {
    'awaiting-moderation': "Nobody has reviewed this yet. It's hidden until it's accepted.",
    'improvements-needed': "Something needs to change first. It's hidden until it's accepted.",
    rejected: "This isn't a fit for the community. It stays hidden.",
    accepted: 'Approved to show on the site.',
  } satisfies Record<Moderation, string>,
  confirmDelete: (name: string) =>
    `Are you sure you want to delete "${name}"? This cannot be undone.`,
};
