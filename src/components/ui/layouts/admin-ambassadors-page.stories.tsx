import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Alert, AlertDescription } from '../alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../card';
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '../chart';
import Information from '../icons/information.svg?react';
import { AdminSection } from '../patterns/admin-section.stories';
import { SiteHeader } from '../patterns/site-header.stories';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table';

type AdminAmbassadorsPageProps = {
  codes: number;
  shared: number;
  opened: number;
  weekly: { label: string; total: number }[];
  members: { name: string; code: string; shares: number; visits: number; created: string }[];
};

const chartConfig: ChartConfig = {
  total: { label: 'New codes', color: 'var(--color-chart-1)' },
};

function AdminAmbassadorsPage({
  codes,
  shared,
  opened,
  weekly,
  members,
}: AdminAmbassadorsPageProps) {
  const totals = [
    {
      name: 'Members with a code',
      detail: 'A member gets a code when they open the grow page or their ambassador settings.',
      value: codes,
    },
    {
      name: 'Shared their link',
      detail: 'Members who sent or copied their link at least once.',
      value: shared,
    },
    {
      name: 'Had a visit',
      detail: 'Members whose link was opened at least once.',
      value: opened,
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
        page="Ambassadors"
        viewOnlyPages={['Overview', 'Segments', 'Onboarding', 'Supporters', 'Ambassadors']}
      >
        <div className="flex flex-col gap-4">
          <Alert variant="muted" role="note" className="w-fit">
            <Information />
            <AlertDescription size="sm">
              New supporters aren't counted here yet. We don't record who invited them.
            </AlertDescription>
          </Alert>
          <div className="flex max-w-160 flex-col gap-1">
            <h1 className="font-heading text-2xl">Ambassadors</h1>
            <p className="text-sm text-muted-foreground">
              Members with their own code, and how often their links are opened.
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
              <CardTitle>New codes per week</CardTitle>
              <CardDescription>
                Weeks run Monday to Sunday (UTC). The latest week is still in progress.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <BarChart data={weekly} accessibilityLayer>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    interval="preserveEnd"
                    minTickGap={12}
                  />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar
                    isAnimationActive={false}
                    dataKey="total"
                    fill="var(--color-total)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4">
            <h2 className="text-base font-semibold">All codes</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Shares</TableHead>
                  <TableHead>Visits</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} variant="muted" className="h-24 text-center">
                      No codes yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  members.map(({ name, code, shares, visits, created }) => (
                    <TableRow key={code}>
                      <TableCell variant="strong">{name}</TableCell>
                      <TableCell>{code}</TableCell>
                      <TableCell>{shares}</TableCell>
                      <TableCell>{visits}</TableCell>
                      <TableCell variant="muted">{created}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </AdminSection>
    </SiteHeader>
  );
}

const weekly = [
  { label: '30 Nov', total: 1 },
  { label: '7 Dec', total: 2 },
  { label: '14 Dec', total: 3 },
  { label: '21 Dec', total: 5 },
];

const meta = {
  title: 'Layouts/AdminAmbassadorsPage',
  component: AdminAmbassadorsPage,
  args: {
    codes: 11,
    shared: 6,
    opened: 3,
    weekly,
    members: [
      {
        name: 'Galena Giugovaz',
        code: 'GALENAGI-X4K2',
        shares: 10,
        visits: 14,
        created: '21 Dec 2026',
      },
      { name: 'Sampath Pini', code: 'SAMPATHP-7HQM', shares: 8, visits: 9, created: '15 Dec 2026' },
      { name: 'Melisa Vang', code: 'MELISAVA-R3TB', shares: 6, visits: 1, created: '2 Dec 2026' },
    ],
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'An admin page that lists every ambassador code, with totals and a chart of new codes above it. A note above the title says what is not counted yet. Nothing can be changed on it. Mirrors `AmbassadorsPage` in `src/pages/Admin/Ambassadors` (`/admin/ambassadors`), its `StatCard` and its `AdminPageHeader`. Member names open the Admin user panel pattern on the real page, and long lists have pagination. Built from Alert, Card, Chart, Table and the Site header and Admin section patterns.',
      },
    },
  },
} satisfies Meta<typeof AdminAmbassadorsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: {
    codes: 0,
    shared: 0,
    opened: 0,
    weekly: weekly.map(({ label }) => ({ label, total: 0 })),
    members: [],
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
