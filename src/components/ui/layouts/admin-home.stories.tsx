import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button';
import { Card, CardContent, CardFooter } from '../card';
import { SiteHeader } from '../patterns/site-header.stories';

type AdminHomeProps = {
  organisationCount: number;
  projectCount: number;
  reportCount: number;
};

function AdminHome({ organisationCount, projectCount, reportCount }: AdminHomeProps) {
  const isNothingWaiting = organisationCount === 0 && projectCount === 0 && reportCount === 0;

  return (
    <SiteHeader isLoggedIn isAdminArea active="home">
      <main className="min-h-120 bg-muted">
        <div className="mx-auto flex w-full max-w-192 flex-col gap-6 px-4 py-6">
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-2xl">Welcome to admin</h1>
            <p className="text-muted-foreground">
              Most screens here only let you find and check things. They have an eye in the menu. New
              to this? Start with{' '}
              <a href="#guides" className="text-link underline">
                Guides for Admins
              </a>
              .
            </p>
          </div>

          <section aria-labelledby="layout-needs-attention" className="flex flex-col gap-3">
            <h2 id="layout-needs-attention" className="font-semibold">
              Needs your attention
            </h2>

            {isNothingWaiting && (
              <Card>
                <CardContent>
                  <p>
                    Nothing is waiting for you right now. New organisations, projects and reports
                    will show here.
                  </p>
                </CardContent>
              </Card>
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
              {reportCount > 0 && (
                <Card>
                  <CardContent className="flex-1">
                    <div className="flex flex-col gap-2">
                      <p className="flex items-baseline gap-2">
                        <span className="text-3xl font-semibold">{reportCount}</span>
                        open reports
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Problems and ideas people sent us. Close each one when it's dealt with.
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button size="lg">Review reports</Button>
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
        </div>
      </main>
    </SiteHeader>
  );
}

const meta = {
  title: 'Layouts/AdminHome',
  component: AdminHome,
  args: { organisationCount: 3, projectCount: 2, reportCount: 5 },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The first page admins see. It counts what is waiting for them, with one card for each list. A card only shows when something is waiting, and a message shows when nothing is. It has no sidebar, because it belongs to no section. Mirrors `HomePage` in `src/pages/Admin/Home` (`/admin`). Built from Card, Button and the Site header pattern.',
      },
    },
  },
} satisfies Meta<typeof AdminHome>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OneKindWaiting: Story = {
  args: { projectCount: 0, reportCount: 0 },
};

export const NothingWaiting: Story = {
  args: { organisationCount: 0, projectCount: 0, reportCount: 0 },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
