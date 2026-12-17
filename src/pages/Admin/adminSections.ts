import { type INavMenuEntry, isUnderPath, type NavIcon } from 'src/pages/PageList';
import NavAcademy from '@/components/ui/icons/nav-academy.svg?react';
import NavActivity from '@/components/ui/icons/nav-activity.svg?react';
import NavAudience from '@/components/ui/icons/nav-audience.svg?react';
import NavContent from '@/components/ui/icons/nav-content.svg?react';
import NavGuides from '@/components/ui/icons/nav-guides.svg?react';
import NavHome from '@/components/ui/icons/nav-home.svg?react';
import NavSettings from '@/components/ui/icons/nav-settings.svg?react';
import { ADMIN_GUIDES, GUIDES_PATH, getGuideHref } from './Guides/guides';
import { adminLabels } from './labels';

interface AdminPage {
  label: string;
  href: string;
}

interface AdminSection {
  label: string;
  icon: NavIcon;
  pages: AdminPage[];
  hasDividerBefore?: boolean;
}

export const ADMIN_SECTIONS: AdminSection[] = [
  {
    label: 'Audience',
    icon: NavAudience,
    pages: [
      { label: 'Overview', href: '/admin/users' },
      { label: 'Segments', href: '/admin/audience' },
      { label: 'Supporters', href: '/admin/supporters' },
      { label: 'Organisations', href: '/admin/organisations' },
      { label: 'Audit log', href: '/admin/audit-log' },
      { label: 'Profile types', href: '/admin/profile-types' },
      { label: 'Badges', href: '/admin/badges' },
      { label: 'Impact', href: '/admin/settings/impact' },
    ],
  },
  {
    label: 'Content',
    icon: NavContent,
    pages: [
      { label: 'News', href: '/admin/news' },
      { label: 'Projects', href: '/admin/projects' },
      { label: 'Remakes', href: '/admin/remakes' },
      { label: 'Research', href: '/admin/research' },
      { label: 'Questions', href: '/admin/questions' },
      { label: 'Map pins', href: '/admin/map-pins' },
      { label: 'Categories', href: '/admin/categories' },
      { label: 'Tags', href: '/admin/tags' },
    ],
  },
  {
    label: 'Academy',
    icon: NavAcademy,
    pages: [{ label: 'Academy page', href: '/admin/academy' }],
  },
  {
    label: 'Activity',
    icon: NavActivity,
    pages: [
      { label: 'Comments', href: '/admin/comments' },
      { label: 'Messages', href: '/admin/messages' },
      { label: 'Notifications', href: '/admin/notifications' },
    ],
  },
  {
    label: 'Settings',
    icon: NavSettings,
    pages: [
      { label: 'Colour theme', href: '/admin/settings/theme' },
      { label: 'Banner', href: '/admin/banners' },
      { label: 'News CTA', href: '/admin/settings/news-cta' },
      { label: 'Welcome email', href: '/admin/settings/welcome-email' },
      { label: 'Grow', href: '/admin/settings/share' },
    ],
  },
  {
    label: adminLabels.guides,
    icon: NavGuides,
    hasDividerBefore: true,
    pages: [
      { label: 'All guides', href: GUIDES_PATH },
      ...ADMIN_GUIDES.map(({ slug, title }) => ({ label: title, href: getGuideHref(slug) })),
    ],
  },
];

const SECTION_LINKS = ADMIN_SECTIONS.flatMap(
  ({ label, icon, pages, hasDividerBefore }): INavMenuEntry[] => {
    const activePaths = pages.map(({ href }) => href);
    const leaf = { title: label, icon, path: activePaths[0], activePaths };

    return [
      ...(hasDividerBefore ? [{ kind: 'divider' as const, id: `before-${label}` }] : []),
      { kind: 'leaf', leaf },
    ];
  },
);

export const ADMIN_NAVIGATION: INavMenuEntry[] = [
  { kind: 'leaf', leaf: { title: 'Home', icon: NavHome, path: '/admin', isExact: true } },
  ...SECTION_LINKS,
];

export const findAdminPage = (pathname: string) =>
  ADMIN_SECTIONS.flatMap((section) => section.pages.map((page) => ({ section, page })))
    .filter(({ page }) => isUnderPath(pathname, page.href))
    .sort((a, b) => b.page.href.length - a.page.href.length)
    .at(0);
