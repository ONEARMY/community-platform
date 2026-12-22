import { type INavMenuEntry, isUnderPath, type NavGlyph } from 'src/pages/PageList';
import { ADMIN_GUIDES, GUIDES_PATH, getGuideHref } from './Guides/guides';
import { adminLabels } from './labels';

interface AdminPage {
  label: string;
  href: string;
}

interface AdminSection {
  label: string;
  icon: NavGlyph;
  pages: AdminPage[];
  hasDividerBefore?: boolean;
}

export const ADMIN_SECTIONS: AdminSection[] = [
  {
    label: 'Audience',
    icon: 'nav-audience',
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
    icon: 'nav-content',
    pages: [
      { label: 'News', href: '/admin/news' },
      { label: 'News CTA', href: '/admin/settings/news-cta' },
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
    icon: 'nav-academy',
    pages: [{ label: 'Academy page', href: '/admin/academy' }],
  },
  {
    label: 'Activity',
    icon: 'nav-activity',
    pages: [
      { label: 'Comments', href: '/admin/comments' },
      { label: 'Messages', href: '/admin/messages' },
      { label: 'Notifications', href: '/admin/notifications' },
      { label: 'Welcome email', href: '/admin/settings/welcome-email' },
    ],
  },
  {
    label: 'Settings',
    icon: 'nav-settings',
    pages: [
      { label: 'Colour theme', href: '/admin/settings/theme' },
      { label: 'Banner', href: '/admin/banners' },
    ],
  },
  {
    label: adminLabels.guides,
    icon: 'nav-guides',
    hasDividerBefore: true,
    pages: [
      { label: 'All guides', href: GUIDES_PATH },
      ...ADMIN_GUIDES.map(({ slug, title }) => ({ label: title, href: getGuideHref(slug) })),
    ],
  },
];

export const ADMIN_NAVIGATION = ADMIN_SECTIONS.flatMap(
  ({ label, icon, pages, hasDividerBefore }): INavMenuEntry[] => {
    const activePaths = pages.map(({ href }) => href);
    const leaf = { title: label, icon, path: activePaths[0], activePaths };

    return [
      ...(hasDividerBefore ? [{ kind: 'divider' as const, id: `before-${label}` }] : []),
      { kind: 'leaf', leaf },
    ];
  },
);

export const findAdminPage = (pathname: string) =>
  ADMIN_SECTIONS.flatMap((section) => section.pages.map((page) => ({ section, page })))
    .filter(({ page }) => isUnderPath(pathname, page.href))
    .sort((a, b) => b.page.href.length - a.page.href.length)
    .at(0);
