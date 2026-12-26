import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../card';
import { AdminSection } from '../patterns/admin-section.stories';
import { SiteHeader } from '../patterns/site-header.stories';

type AdminOnboardingPageProps = {
  members: number;
  finished: number;
  closed: number;
  steps: { label: string; total: number }[];
};

function AdminOnboardingPage({ members, finished, closed, steps }: AdminOnboardingPageProps) {
  const totals = [
    {
      name: 'New members',
      detail:
        "Joined since 17 December 2026, when the checklist started. Organisations don't get it.",
      value: members,
    },
    {
      name: 'Finished every step',
      detail: 'New members who completed all four steps.',
      value: finished,
    },
    {
      name: 'Closed the checklist',
      detail: 'New members who chose "I\'m all set up".',
      value: closed,
    },
  ];

  return (
    <SiteHeader isLoggedIn isAdminArea active="audience">
      <AdminSection
        section="Audience"
        pages={[
          'Overview',
          'Segments',
          'Onboarding',
          'Supporters',
          'Ambassadors',
          'Organisations',
          'Export',
          'Profile types',
          'Badges',
          'Impact',
        ]}
        page="Onboarding"
        viewOnlyPages={['Overview', 'Segments', 'Onboarding', 'Supporters', 'Ambassadors']}
      >
        <div className="flex flex-col gap-4">
          <div className="flex max-w-160 flex-col gap-1">
            <h1 className="font-heading text-2xl">Onboarding</h1>
            <p className="text-sm text-muted-foreground">
              How far new members get with the checklist on the news page.
            </p>
            <p className="text-sm text-muted-foreground">
              <strong className="font-semibold">View only.</strong>
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {totals.map(({ name, detail, value }) => (
              <Card key={name} className="h-full">
                <CardHeader>
                  <CardTitle>{name}</CardTitle>
                  <CardDescription>{detail}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="text-3xl font-semibold">{value}</span>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Steps completed</CardTitle>
              <CardDescription>
                The number and percentage of new members who completed each step.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {members === 0 ? (
                <p className="text-sm text-muted-foreground">No new members yet.</p>
              ) : (
                <ol className="flex flex-col gap-4 text-sm">
                  {steps.map(({ label, total }) => (
                    <li key={label} className="flex flex-col gap-1">
                      <span className="flex justify-between gap-2">
                        <span>{label}</span>
                        <span className="whitespace-nowrap text-muted-foreground">
                          {total} ({(total / members) * 100}%)
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="block h-2 w-full overflow-hidden rounded-full bg-muted"
                      >
                        <span
                          className="block h-full rounded-full bg-chart-1"
                          style={{ width: `${(total / members) * 100}%` }}
                        />
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
      </AdminSection>
    </SiteHeader>
  );
}

const meta = {
  title: 'Layouts/AdminOnboardingPage',
  component: AdminOnboardingPage,
  args: {
    members: 40,
    finished: 4,
    closed: 7,
    steps: [
      { label: 'Create your account', total: 40 },
      { label: 'Complete your profile', total: 30 },
      { label: 'Share the community', total: 10 },
      { label: 'Download the app', total: 5 },
    ],
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'An admin page that shows how many people reach each step of a journey, as a number, a percentage and a bar. Nothing can be changed on it. Mirrors `OnboardingPage` in `src/pages/Admin/Onboarding` (`/admin/onboarding`), its `StatCard` and its `AdminPageHeader`. The steps are the ones in the New member checklist pattern. Built from Card and the Site header and Admin section patterns.',
      },
    },
  },
} satisfies Meta<typeof AdminOnboardingPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { members: 0, finished: 0, closed: 0 },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
