export const GUIDES_PATH = '/admin/guides';

export const ADMIN_GUIDES = [
  {
    slug: 'who-can-do-what',
    title: 'Who can do what',
    summary: 'What each role lets someone do.',
  },
  {
    slug: 'handle-with-care',
    title: 'Handle with care',
    summary: 'The actions that are hard to undo, or that affect other people.',
  },
  {
    slug: 'not-in-the-app-yet',
    title: 'Not in the app yet',
    summary: 'Jobs a developer still needs to do for you.',
  },
  {
    slug: 'reviewing-organisations',
    title: 'Reviewing organisations',
    summary: 'How to accept an organisation, or ask for changes.',
  },
  {
    slug: 'audience-segments',
    title: 'Audience segments',
    summary: 'How we sort every account into one of four groups.',
  },
  {
    slug: 'badges',
    title: 'Badges',
    summary: 'What badges unlock, and what to check before you change one.',
  },
  {
    slug: 'emails-we-send',
    title: 'Emails we send',
    summary: 'Every email people can get from us, and when.',
  },
  {
    slug: 'our-design-guide',
    title: 'Our design guide',
    summary: 'What our sites are built from, and when to take a look.',
  },
] as const;

export type AdminGuide = (typeof ADMIN_GUIDES)[number];
export type AdminGuideSlug = AdminGuide['slug'];

export const getGuideHref = (slug: AdminGuideSlug) => `${GUIDES_PATH}/${slug}`;
