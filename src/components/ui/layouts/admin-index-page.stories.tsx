import type { Meta, StoryObj } from '@storybook/react-vite';
import { ActivityIndexPage } from 'src/pages/Admin/Activity/ActivityIndexPage';
import { ADMIN_SECTIONS } from 'src/pages/Admin/adminSections';
import { ContentIndexPage } from 'src/pages/Admin/Content/ContentIndexPage';
import { SettingsIndexPage } from 'src/pages/Admin/Settings/SettingsIndexPage';
import type { ReactNode } from 'react';
import { AdminSection } from '../patterns/admin-section.stories';
import { SiteHeader } from '../patterns/site-header.stories';

type AdminIndexPageProps = {
  section: string;
  children: ReactNode;
};

function AdminIndexPage({ section, children }: AdminIndexPageProps) {
  const pages = ADMIN_SECTIONS.find(({ label }) => label === section)?.pages ?? [];

  return (
    <SiteHeader isLoggedIn isAdminArea active={section.toLowerCase()}>
      <AdminSection
        section={section}
        pages={pages.map(({ label }) => label)}
        page="Overview"
        viewOnlyPages={pages.filter(({ isViewOnly }) => isViewOnly).map(({ label }) => label)}
      >
        {children}
      </AdminSection>
    </SiteHeader>
  );
}

const contentCounts = {
  news: 48,
  projects: 1264,
  projectsToModerate: 3,
  remakes: 1,
  research: 27,
  questions: 312,
  mapPins: 2140,
  categories: 18,
  tags: 64,
};

const meta = {
  title: 'Layouts/AdminIndexPage',
  component: AdminIndexPage,
  args: {
    section: 'Content',
    children: <ContentIndexPage counts={contentCounts} />,
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The first page of an admin section, with a card for each of its pages. A card says what the page is for and shows one useful fact. The whole card is a link. Something waiting for a review gets a warning badge. Groups with their own heading are optional. Mirrors `ContentIndexPage`, `ActivityIndexPage` and `SettingsIndexPage` in `src/pages/Admin`, which share `AdminSectionIndex` and `AdminCardGrid`. The names, icons and descriptions come from `adminSections.ts`. Built from Card, Badge, Separator and the Site header and Admin section patterns.',
      },
    },
  },
} satisfies Meta<typeof AdminIndexPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Content: Story = {};

export const Activity: Story = {
  args: {
    section: 'Activity',
    children: (
      <ActivityIndexPage
        counts={{
          comments: 86,
          messages: 12,
          notifications: 1430,
          notificationsRead: 612,
          emails: 940,
          emailsOpened: 388,
          shares: 24,
          visits: 57,
          auditChanges: 9,
        }}
      />
    ),
  },
};

export const Settings: Story = {
  args: {
    section: 'Settings',
    children: (
      <SettingsIndexPage
        settings={{
          colours: [
            { name: 'Primary', value: '#fee77b' },
            { name: 'Accent', value: '#83ceeb' },
            { name: 'Secondary', value: '#fff0b4' },
          ],
          bannerText: 'Our new academy is open. Come and learn how to start a recycling space.',
          hasNewsCta: true,
          hasWelcomeEmail: false,
          growPhotoCount: 4,
        }}
      />
    ),
  },
};

export const NothingSet: Story = {
  args: {
    section: 'Settings',
    children: (
      <SettingsIndexPage
        settings={{
          colours: [],
          bannerText: null,
          hasNewsCta: false,
          hasWelcomeEmail: false,
          growPhotoCount: 0,
        }}
      />
    ),
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
