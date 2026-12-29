import type { NavIcon } from 'src/pages/PageList';
import NavBadges from '@/components/ui/icons/nav-badges.svg?react';
import NavCare from '@/components/ui/icons/nav-care.svg?react';
import NavDesignGuide from '@/components/ui/icons/nav-design-guide.svg?react';
import NavEmails from '@/components/ui/icons/nav-emails.svg?react';
import NavExport from '@/components/ui/icons/nav-export.svg?react';
import NavNotYet from '@/components/ui/icons/nav-not-yet.svg?react';
import NavOrganisations from '@/components/ui/icons/nav-organisations.svg?react';
import NavRoles from '@/components/ui/icons/nav-roles.svg?react';
import NavSegments from '@/components/ui/icons/nav-segments.svg?react';

export const GUIDES_PATH = '/admin/guides';

export const GUIDE_GROUPS = [
  { id: 'start', label: 'Start here' },
  { id: 'how-to', label: 'How to' },
  { id: 'good-to-know', label: 'Good to know' },
] as const;

export const ADMIN_GUIDES = [
  {
    slug: 'who-can-do-what',
    title: 'Who can do what',
    summary: 'What each role lets someone do.',
    group: 'start',
    icon: NavRoles,
  },
  {
    slug: 'handle-with-care',
    title: 'Handle with care',
    summary: 'The actions that are hard to undo, or that affect other people.',
    group: 'start',
    icon: NavCare,
  },
  {
    slug: 'not-in-the-app-yet',
    title: 'Not in the app yet',
    summary: 'Jobs a developer still needs to do for you.',
    group: 'start',
    icon: NavNotYet,
  },
  {
    slug: 'reviewing-organisations',
    title: 'Reviewing organisations',
    summary: 'How to accept an organisation, or ask for changes.',
    group: 'how-to',
    icon: NavOrganisations,
  },
  {
    slug: 'audience-segments',
    title: 'Audience segments',
    summary: 'How we sort every account into one of four groups.',
    group: 'good-to-know',
    icon: NavSegments,
  },
  {
    slug: 'badges',
    title: 'Badges',
    summary: 'What badges unlock, and what to check before you change one.',
    group: 'how-to',
    icon: NavBadges,
  },
  {
    slug: 'exporting-user-data',
    title: 'Exporting user data',
    summary: 'How to download a list of people, and look after it.',
    group: 'how-to',
    icon: NavExport,
  },
  {
    slug: 'emails-we-send',
    title: 'Emails we send',
    summary: 'Every email people can get from us, and when.',
    group: 'good-to-know',
    icon: NavEmails,
  },
  {
    slug: 'our-design-guide',
    title: 'Our design guide',
    summary: 'What our sites are built from, and when to take a look.',
    group: 'good-to-know',
    icon: NavDesignGuide,
  },
] as const satisfies readonly {
  slug: string;
  title: string;
  summary: string;
  group: (typeof GUIDE_GROUPS)[number]['id'];
  icon: NavIcon;
}[];

export type AdminGuide = (typeof ADMIN_GUIDES)[number];
export type AdminGuideSlug = AdminGuide['slug'];

export const getGuideHref = (slug: AdminGuideSlug) => `${GUIDES_PATH}/${slug}`;
