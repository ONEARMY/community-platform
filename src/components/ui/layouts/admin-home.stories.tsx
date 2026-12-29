import type { Meta, StoryObj } from '@storybook/react-vite';
import { LatestCard } from 'src/pages/Admin/Home/LatestCard';
import { ShortcutsCard } from 'src/pages/Admin/Home/ShortcutsCard';
import { WeekCards } from 'src/pages/Admin/Home/WeekCards';
import type { AdminHomeOverview } from 'src/services/adminHomeService';
import type { AdminLatestPost } from 'src/services/adminLatestService.server';
import { Alert, AlertDescription } from '../alert';
import { Button } from '../button';
import { Card, CardContent, CardFooter } from '../card';
import { SiteHeader } from '../patterns/site-header.stories';

const HOUR_MS = 60 * 60 * 1000;

const post = (
  id: number,
  type: AdminLatestPost['type'],
  name: string,
  author: string | null,
  hoursAgo: number,
): AdminLatestPost => ({
  id,
  type,
  title: name,
  href: `#${type}`,
  author,
  publishedAt: new Date(Date.now() - hoursAgo * HOUR_MS).toISOString(),
});

const OVERVIEW: AdminHomeOverview = {
  weekCounts: {
    accounts: { thisWeek: 128, lastWeek: 1140 },
    posts: { thisWeek: 29, lastWeek: 28 },
    comments: { thisWeek: 86, lastWeek: 71 },
    shares: { thisWeek: 24, lastWeek: 31 },
  },
  latestPosts: [
    post(1, 'news', 'Our new academy is open', 'Precious Plastic', 3),
    post(2, 'remakes', 'Plastic bench', 'Chioma', 8),
    post(3, 'projects', 'Build a sheet press from a car jack and an old oven', 'Ana', 20),
    post(
      4,
      'research',
      'Can we recycle fishing nets at home?',
      'A workspace with a very long name in the middle of Portugal',
      30,
    ),
    post(5, 'questions', 'Which plastic is this?', null, 100),
  ],
};

type AdminHomeProps = {
  organisationCount: number;
  projectCount: number;
  overview?: AdminHomeOverview;
  hasError?: boolean;
};

function AdminHome({
  organisationCount,
  projectCount,
  overview,
  hasError = false,
}: AdminHomeProps) {
  const isNothingWaiting = organisationCount === 0 && projectCount === 0;

  return (
    <SiteHeader isLoggedIn isAdminArea active="home">
      <main className="min-h-120 bg-muted">
        <div className="mx-auto flex w-full max-w-192 flex-col gap-6 px-4 py-6">
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-2xl">Welcome to admin</h1>
            <p className="text-muted-foreground">Here's what's happening in your community.</p>
          </div>

          <section aria-labelledby="layout-needs-attention" className="flex flex-col gap-3">
            <h2 id="layout-needs-attention" className="font-semibold">
              Needs your attention
            </h2>

            {isNothingWaiting && (
              <p className="text-muted-foreground">Nothing is waiting for you right now.</p>
            )}

            <div className="grid gap-4 empty:hidden sm:grid-cols-2">
              {organisationCount > 0 && (
                <Card>
                  <CardContent className="flex-1">
                    <div className="flex flex-col gap-2">
                      <p className="flex items-baseline gap-2">
                        <span className="text-3xl font-semibold">{organisationCount}</span>
                        organisations to review
                      </p>
                      <p className="text-sm text-muted-foreground">
                        They won't show on the map until you accept them. If you send one back,
                        they'll see your feedback.
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button size="lg">Review organisations</Button>
                  </CardFooter>
                </Card>
              )}
              {projectCount > 0 && (
                <Card>
                  <CardContent className="flex-1">
                    <div className="flex flex-col gap-2">
                      <p className="flex items-baseline gap-2">
                        <span className="text-3xl font-semibold">{projectCount}</span>
                        projects awaiting moderation
                      </p>
                      <p className="text-sm text-muted-foreground">
                        They're hidden from the library until accepted. You can't accept them here
                        yet, so ask a developer.
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button variant="outline" size="lg">
                      See projects
                    </Button>
                  </CardFooter>
                </Card>
              )}
            </div>
          </section>

          {hasError ? (
            <Alert variant="destructive">
              <AlertDescription>
                We couldn't load this week's numbers and the latest posts. Refresh the page to try
                again.
              </AlertDescription>
            </Alert>
          ) : (
            <section aria-labelledby="layout-this-week" className="flex flex-col gap-3">
              <h2 id="layout-this-week" className="font-semibold">
                This week
              </h2>
              <WeekCards counts={overview?.weekCounts} />
            </section>
          )}

          <div className="grid items-start gap-4 sm:grid-cols-5">
            {!hasError && (
              <div className="min-w-0 sm:col-span-3">
                <LatestCard posts={overview?.latestPosts} />
              </div>
            )}
            <div className="sm:col-span-2">
              <ShortcutsCard />
            </div>
          </div>
        </div>
      </main>
    </SiteHeader>
  );
}

const meta = {
  title: 'Layouts/AdminHome',
  component: AdminHome,
  args: { organisationCount: 3, projectCount: 2, overview: OVERVIEW },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The first page admins see. It counts what is waiting for them, with one card for each list. A card only shows when something is waiting, and a message shows when nothing is. Below that are the numbers of the last 7 days, the five newest posts and shortcuts. They load after the rest of the page, so they never hold back what needs attention. It has no sidebar, because it belongs to no section. Mirrors `HomePage` in `src/pages/Admin/Home` (`/admin`). Built from Alert, Card, Button, Display date, Skeleton and the Site header pattern.',
      },
    },
  },
} satisfies Meta<typeof AdminHome>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OneKindWaiting: Story = {
  args: { projectCount: 0 },
};

export const NothingWaiting: Story = {
  args: { organisationCount: 0, projectCount: 0 },
};

export const Loading: Story = {
  args: { overview: undefined },
};

export const NothingPublished: Story = {
  args: {
    organisationCount: 0,
    projectCount: 0,
    overview: {
      weekCounts: {
        accounts: { thisWeek: 0, lastWeek: 0 },
        posts: { thisWeek: 0, lastWeek: 0 },
        comments: { thisWeek: 0, lastWeek: 0 },
        shares: { thisWeek: 0, lastWeek: 0 },
      },
      latestPosts: [],
    },
  },
};

export const LoadError: Story = {
  args: { overview: undefined, hasError: true },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
