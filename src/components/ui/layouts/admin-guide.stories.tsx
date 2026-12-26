import type { Meta, StoryObj } from '@storybook/react-vite';
import { AdminSection } from '../patterns/admin-section.stories';
import { SiteHeader } from '../patterns/site-header.stories';

const guides = [
  'All guides',
  'Who can do what',
  'Handle with care',
  'Not in the app yet',
  'Reviewing organisations',
  'Audience segments',
  'Badges',
  'Emails we send',
  'Our design guide',
];

function AdminGuide() {
  return (
    <SiteHeader isLoggedIn isAdminArea active="guides">
      <AdminSection section="Guides for Admins" pages={guides} page="Reviewing organisations">
        <div className="flex max-w-160 flex-col gap-1 pb-4">
          <h1 className="font-heading text-2xl">Reviewing organisations</h1>
          <p className="text-sm text-muted-foreground">
            How to accept an organisation, or ask for changes.
          </p>
        </div>
        <article className="prose pb-8 dark:prose-invert">
          <p>
            We check every new organisation before it goes live. Until you accept one, its profile
            and map pin stay hidden.
          </p>
          <h2>How to review one</h2>
          <ol>
            <li>
              Open <a href="#organisations">Organisations</a>. It starts with the ones waiting for
              you.
            </li>
            <li>Choose the organisation's name to look at its profile.</li>
            <li>Go back, open the menu at the end of its row and choose Moderate.</li>
            <li>Pick a status, add feedback if it's needed, and save.</li>
          </ol>
          <h2>Which status to pick</h2>
          <dl>
            <dt>Accepted</dt>
            <dd>The profile and map pin go live.</dd>
            <dt>Improvements needed</dt>
            <dd>
              Something is missing or unclear. Say what to change, because they'll see your
              feedback.
            </dd>
          </dl>
        </article>
      </AdminSection>
    </SiteHeader>
  );
}

const meta = {
  title: 'Layouts/AdminGuide',
  component: AdminGuide,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A guide in Guides for Admins: one title with a one-line description, short sections and links to the pages it talks about. Use headings, lists and term lists, and let `prose` style them. Mirrors `GuidePage` in `src/pages/Admin/Guides` (`/admin/guides/reviewing-organisations`) and its `AdminPageHeader`, shortened here. Built from the Site header and Admin section patterns.',
      },
    },
  },
} satisfies Meta<typeof AdminGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
