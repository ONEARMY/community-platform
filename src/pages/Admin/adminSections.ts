import { type INavMenuEntry, isUnderPath, type NavIcon } from 'src/pages/PageList';
import NavAcademy from '@/components/ui/icons/nav-academy.svg?react';
import NavActivity from '@/components/ui/icons/nav-activity.svg?react';
import NavAmbassadors from '@/components/ui/icons/nav-ambassadors.svg?react';
import NavAudience from '@/components/ui/icons/nav-audience.svg?react';
import NavAuditLog from '@/components/ui/icons/nav-audit-log.svg?react';
import NavBadges from '@/components/ui/icons/nav-badges.svg?react';
import NavBanner from '@/components/ui/icons/nav-banner.svg?react';
import NavCare from '@/components/ui/icons/nav-care.svg?react';
import NavCategories from '@/components/ui/icons/nav-categories.svg?react';
import NavColourTheme from '@/components/ui/icons/nav-colour-theme.svg?react';
import NavComments from '@/components/ui/icons/nav-comments.svg?react';
import NavContent from '@/components/ui/icons/nav-content.svg?react';
import NavDesignGuide from '@/components/ui/icons/nav-design-guide.svg?react';
import NavEmails from '@/components/ui/icons/nav-emails.svg?react';
import NavGuides from '@/components/ui/icons/nav-guides.svg?react';
import NavHome from '@/components/ui/icons/nav-home.svg?react';
import NavImpact from '@/components/ui/icons/nav-impact.svg?react';
import NavLibrary from '@/components/ui/icons/nav-library.svg?react';
import NavMap from '@/components/ui/icons/nav-map.svg?react';
import NavMessages from '@/components/ui/icons/nav-messages.svg?react';
import NavNewsCta from '@/components/ui/icons/nav-news-cta.svg?react';
import NavNotYet from '@/components/ui/icons/nav-not-yet.svg?react';
import NavNotifications from '@/components/ui/icons/nav-notifications.svg?react';
import NavOnboarding from '@/components/ui/icons/nav-onboarding.svg?react';
import NavOrganisations from '@/components/ui/icons/nav-organisations.svg?react';
import NavProfile from '@/components/ui/icons/nav-profile.svg?react';
import NavProfileTypes from '@/components/ui/icons/nav-profile-types.svg?react';
import NavQuestions from '@/components/ui/icons/nav-questions.svg?react';
import NavRemakes from '@/components/ui/icons/nav-remakes.svg?react';
import NavReports from '@/components/ui/icons/nav-reports.svg?react';
import NavResearch from '@/components/ui/icons/nav-research.svg?react';
import NavRoles from '@/components/ui/icons/nav-roles.svg?react';
import NavSegments from '@/components/ui/icons/nav-segments.svg?react';
import NavSettings from '@/components/ui/icons/nav-settings.svg?react';
import NavShare from '@/components/ui/icons/nav-share.svg?react';
import NavShares from '@/components/ui/icons/nav-shares.svg?react';
import NavSupporter from '@/components/ui/icons/nav-supporter.svg?react';
import NavTags from '@/components/ui/icons/nav-tags.svg?react';
import NavUpdates from '@/components/ui/icons/nav-updates.svg?react';
import NavWelcomeEmail from '@/components/ui/icons/nav-welcome-email.svg?react';
import { ADMIN_GUIDES, type AdminGuideSlug, GUIDES_PATH, getGuideHref } from './Guides/guides';
import { adminLabels } from './labels';

interface AdminPage {
  label: string;
  href: string;
  icon: NavIcon;
  description?: string;
  group?: string;
  tabTitle?: string;
  isOverview?: boolean;
  isViewOnly?: boolean;
  hasReviewCount?: boolean;
}

interface AdminSection {
  label: string;
  icon: NavIcon;
  pages: AdminPage[];
  hasDividerBefore?: boolean;
}

const GUIDE_ICONS: Record<AdminGuideSlug, NavIcon> = {
  'who-can-do-what': NavRoles,
  'handle-with-care': NavCare,
  'not-in-the-app-yet': NavNotYet,
  'reviewing-organisations': NavOrganisations,
  'audience-segments': NavSegments,
  badges: NavBadges,
  'emails-we-send': NavEmails,
  'our-design-guide': NavDesignGuide,
};

const CONTENT_GROUPS = { posts: 'What people post', sorting: "How it's sorted" };

const getOverviewPage = (section: string, href: string, icon: NavIcon): AdminPage => ({
  label: 'Overview',
  href,
  icon,
  tabTitle: section,
  isOverview: true,
});

export const ADMIN_SECTIONS: AdminSection[] = [
  {
    label: 'Audience',
    icon: NavAudience,
    pages: [
      { label: 'Overview', href: '/admin/users', icon: NavAudience, isViewOnly: true },
      { label: 'Segments', href: '/admin/audience', icon: NavSegments, isViewOnly: true },
      { label: 'Onboarding', href: '/admin/onboarding', icon: NavOnboarding, isViewOnly: true },
      { label: 'Profiles', href: '/admin/profiles', icon: NavProfile },
      { label: 'Supporters', href: '/admin/supporters', icon: NavSupporter, isViewOnly: true },
      { label: 'Ambassadors', href: '/admin/ambassadors', icon: NavAmbassadors, isViewOnly: true },
      {
        label: 'Organisations',
        href: '/admin/organisations',
        icon: NavOrganisations,
        hasReviewCount: true,
      },
      { label: 'Profile types', href: '/admin/profile-types', icon: NavProfileTypes },
      { label: 'Badges', href: '/admin/badges', icon: NavBadges },
      { label: 'Impact', href: '/admin/settings/impact', icon: NavImpact },
    ],
  },
  {
    label: 'Content',
    icon: NavContent,
    pages: [
      getOverviewPage('Content', '/admin/content', NavContent),
      {
        label: 'News',
        href: '/admin/news',
        description: 'Posts and polls.',
        group: CONTENT_GROUPS.posts,
        icon: NavUpdates,
        isViewOnly: true,
      },
      {
        label: 'Projects',
        href: '/admin/projects',
        description: 'Finished projects in the library.',
        group: CONTENT_GROUPS.posts,
        icon: NavLibrary,
        isViewOnly: true,
      },
      {
        label: 'Remakes',
        href: '/admin/remakes',
        description: 'Projects that members made again.',
        group: CONTENT_GROUPS.posts,
        icon: NavRemakes,
        isViewOnly: true,
      },
      {
        label: 'Research',
        href: '/admin/research',
        description: 'Ongoing experiments, with updates.',
        group: CONTENT_GROUPS.posts,
        icon: NavResearch,
        isViewOnly: true,
      },
      {
        label: 'Questions',
        href: '/admin/questions',
        description: 'What members are asking.',
        group: CONTENT_GROUPS.posts,
        icon: NavQuestions,
      },
      {
        label: 'Map pins',
        href: '/admin/map-pins',
        description: 'Where members and organisations are.',
        group: CONTENT_GROUPS.posts,
        icon: NavMap,
        isViewOnly: true,
      },
      {
        label: 'Categories',
        href: '/admin/categories',
        description: 'The groups for each kind of content.',
        group: CONTENT_GROUPS.sorting,
        icon: NavCategories,
      },
      {
        label: 'Tags',
        href: '/admin/tags',
        description: 'Tags members can add to what they post.',
        group: CONTENT_GROUPS.sorting,
        icon: NavTags,
      },
    ],
  },
  {
    label: 'Academy',
    icon: NavAcademy,
    pages: [{ label: 'Academy page', href: '/admin/academy', icon: NavAcademy }],
  },
  {
    label: 'Activity',
    icon: NavActivity,
    pages: [
      getOverviewPage('Activity', '/admin/activity', NavActivity),
      {
        label: 'Comments',
        href: '/admin/comments',
        description: 'What people say on posts.',
        icon: NavComments,
      },
      {
        label: 'Messages',
        href: '/admin/messages',
        description: 'Private. Only open them for a report of abuse or spam.',
        icon: NavMessages,
        isViewOnly: true,
      },
      {
        label: 'Reports',
        href: '/admin/reports',
        description: 'Problems and ideas people send us.',
        icon: NavReports,
      },
      {
        label: 'Notifications',
        href: '/admin/notifications',
        description: 'What members get told about.',
        icon: NavNotifications,
        isViewOnly: true,
      },
      {
        label: 'Shares',
        href: '/admin/shares',
        description: 'How often members share their link.',
        icon: NavShares,
        isViewOnly: true,
      },
      {
        label: 'Audit log',
        href: '/admin/audit-log',
        description: 'Who changed what on a profile.',
        icon: NavAuditLog,
        isViewOnly: true,
      },
    ],
  },
  {
    label: 'Settings',
    icon: NavSettings,
    pages: [
      getOverviewPage('Settings', '/admin/settings', NavSettings),
      {
        label: 'Colour theme',
        href: '/admin/settings/theme',
        description: "The site's main colours.",
        icon: NavColourTheme,
      },
      {
        label: 'Banner',
        href: '/admin/banners',
        description: 'A message across the top of every page.',
        icon: NavBanner,
      },
      {
        label: 'News CTA',
        href: '/admin/settings/news-cta',
        description: 'What non-members see on members-only news.',
        icon: NavNewsCta,
      },
      {
        label: 'Welcome email',
        href: '/admin/settings/welcome-email',
        description: 'What new supporters get after paying.',
        icon: NavWelcomeEmail,
      },
      {
        label: 'Grow',
        href: '/admin/settings/grow',
        description: 'The page where members invite a friend.',
        icon: NavShare,
      },
    ],
  },
  {
    label: adminLabels.guides,
    icon: NavGuides,
    hasDividerBefore: true,
    pages: [
      { label: 'All guides', href: GUIDES_PATH, icon: NavGuides },
      ...ADMIN_GUIDES.map(({ slug, title }) => ({
        label: title,
        href: getGuideHref(slug),
        icon: GUIDE_ICONS[slug],
        tabTitle: `Guide: ${title}`,
      })),
    ],
  },
];

const SECTION_LINKS = ADMIN_SECTIONS.flatMap(
  ({ label, icon, pages, hasDividerBefore }): INavMenuEntry[] => {
    const activePaths = pages.filter(({ isOverview }) => !isOverview).map(({ href }) => href);
    const leaf = { title: label, icon, path: pages[0].href, activePaths };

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
    .filter(({ page }) =>
      page.isOverview ? pathname === page.href : isUnderPath(pathname, page.href),
    )
    .sort((a, b) => b.page.href.length - a.page.href.length)
    .at(0);

export const getAdminTitle = (pathname: string) => {
  const page = findAdminPage(pathname)?.page;

  return page ? `${page.tabTitle ?? page.label} - Admin` : 'Admin';
};
