import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '../chart';
import { AdminSection } from '../patterns/admin-section.stories';
import { SiteHeader } from '../patterns/site-header.stories';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table';

type AdminStatsPageProps = {
  totals: { name: string; detail: string; value: number }[];
  weekly: { label: string; shares: number; visits: number }[];
  methods: { label: string; total: string }[];
  members: { name: string; code: string; shares: number; visits: number; supporters: number; created: string }[];
};

const chartConfig: ChartConfig = {
  shares: { label: 'Shares', color: 'var(--color-chart-1)' },
  visits: { label: 'Visits', color: 'var(--color-chart-2)' },
};

function AdminStatsPage({ totals, weekly, methods, members }: AdminStatsPageProps) {
  return (
    <SiteHeader isLoggedIn isAdminArea active="activity">
      <AdminSection
        section="Activity"
        pages={['Overview', 'Comments', 'Messages', 'Notifications', 'Emails', 'Grow', 'Audit log']}
        page="Grow"
        viewOnlyPages={['Messages', 'Notifications', 'Emails', 'Grow', 'Audit log']}
      >
        <div className="flex flex-col gap-4">
          <div className="flex max-w-160 flex-col gap-1">
            <h1 className="font-heading text-2xl">Grow</h1>
            <p className="text-sm text-muted-foreground">
              How members invite people to the community, and how many become supporters.
            </p>
            <p className="text-sm text-muted-foreground">
              <strong className="font-semibold">View only.</strong>
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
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

          <div className="grid gap-4 md:grid-cols-3">
            <div className="min-w-0 md:col-span-2">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Shares and visits per week</CardTitle>
                  <CardDescription>
                    Weeks run Monday to Sunday (UTC). The latest week is still in progress.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-64 w-full">
                    <BarChart data={weekly} accessibilityLayer barGap={2}>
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
                      <ChartLegend content={<ChartLegendContent />} />
                      <Bar
                        isAnimationActive={false}
                        dataKey="shares"
                        fill="var(--color-shares)"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        isAnimationActive={false}
                        dataKey="visits"
                        fill="var(--color-visits)"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
            <div className="min-w-0">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>How members share</CardTitle>
                  <CardDescription>The button they used on the grow page.</CardDescription>
                </CardHeader>
                <CardContent>
                  {methods.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No shares yet.</p>
                  ) : (
                    <ul className="flex flex-col gap-2 text-sm">
                      {methods.map(({ label, total }) => (
                        <li key={label} className="flex justify-between gap-2">
                          <span>{label}</span>
                          <span className="whitespace-nowrap text-muted-foreground">{total}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold">All codes</h2>
              <p className="text-sm text-muted-foreground">Most new supporters first, then most visits.</p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Shares</TableHead>
                  <TableHead>Visits</TableHead>
                  <TableHead>New supporters</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} variant="muted" className="h-24 text-center">
                      No codes yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  members.map(({ name, code, shares, visits, supporters, created }) => (
                    <TableRow key={code}>
                      <TableCell variant="strong">{name}</TableCell>
                      <TableCell>{code}</TableCell>
                      <TableCell>{shares}</TableCell>
                      <TableCell>{visits}</TableCell>
                      <TableCell>{supporters}</TableCell>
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

const getTotals = (codes: number, sharers: number, shares: number, visits: number, supporters: number) => [
  {
    name: 'Members with a code',
    detail: 'A member gets a code when they open the grow page.',
    value: codes,
  },
  { name: 'Members who shared', detail: 'Each member counts once.', value: sharers },
  { name: 'Shares', detail: 'Times a member sent or copied their invite.', value: shares },
  {
    name: 'Visits',
    detail: 'Times a link was opened. One person can count more than once.',
    value: visits,
  },
  {
    name: 'New supporters',
    detail: "People who paid to join with a member's code.",
    value: supporters,
  },
];

const weekly = [
  { label: '30 Nov', shares: 4, visits: 2 },
  { label: '7 Dec', shares: 9, visits: 7 },
  { label: '14 Dec', shares: 6, visits: 11 },
  { label: '21 Dec', shares: 5, visits: 4 },
];

const meta = {
  title: 'Layouts/AdminStatsPage',
  component: AdminStatsPage,
  args: {
    totals: getTotals(4, 3, 24, 24, 3),
    weekly,
    methods: [
      { label: 'Copied the link', total: '12 (50%)' },
      { label: 'Sent from the share menu', total: '9 (37.5%)' },
      { label: 'Copied the message', total: '3 (12.5%)' },
    ],
    members: [
      { name: 'Galena Giugovaz', code: 'GALENAGI-X4K2', shares: 10, visits: 14, supporters: 2, created: '21 Dec 2026' },
      { name: 'Sampath Pini', code: 'SAMPATHP-7HQM', shares: 8, visits: 9, supporters: 1, created: '15 Dec 2026' },
      { name: 'Melisa Vang', code: 'MELISAVA-R3TB', shares: 6, visits: 1, supporters: 0, created: '2 Dec 2026' },
      { name: 'Jo Hardy', code: 'JOHARDY-K8WN', shares: 0, visits: 0, supporters: 0, created: '1 Dec 2026' },
    ],
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'An admin page that counts something, with totals first, then a chart over time, then a table. Nothing can be changed on it. Mirrors `GrowDashboardPage` in `src/pages/Admin/Grow` (`/admin/activity/grow`), its `StatCard` and its `AdminPageHeader`. Member names open the Admin user panel pattern on the real page, and long lists have pagination. Built from Card, Chart, Table and the Site header and Admin section patterns.',
      },
    },
  },
} satisfies Meta<typeof AdminStatsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: {
    totals: getTotals(0, 0, 0, 0, 0),
    weekly: weekly.map(({ label }) => ({ label, shares: 0, visits: 0 })),
    methods: [],
    members: [],
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
