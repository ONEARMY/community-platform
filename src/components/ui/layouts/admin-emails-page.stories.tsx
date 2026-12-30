import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Alert, AlertDescription } from '../alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '../chart';
import Information from '../icons/information.svg?react';
import { AdminSection } from '../patterns/admin-section.stories';
import { SiteHeader } from '../patterns/site-header.stories';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table';

type Row = { name: string; cells: string[] };

type AdminEmailsPageProps = {
  note?: string;
  totals: { name: string; detail: string; value: string }[];
  weekly: { label: string; delivered: number; opened: number }[];
  news: Row[];
  types: Row[];
};

const chartConfig: ChartConfig = {
  delivered: { label: 'Delivered', color: 'var(--color-chart-1)' },
  opened: { label: 'Opened', color: 'var(--color-chart-2)' },
};

const totalHeads = ['Delivered', 'Opened', 'Total opens', "Didn't arrive"];

function TotalsTable({
  title,
  heads,
  rows,
  empty,
}: {
  title: string;
  heads: string[];
  rows: Row[];
  empty: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-base font-semibold">{title}</h2>
      <Table>
        <TableHeader>
          <TableRow>
            {heads.map((head) => (
              <TableHead key={head}>{head}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={heads.length} variant="muted" className="h-24 text-center">
                {empty}
              </TableCell>
            </TableRow>
          ) : (
            rows.map(({ name, cells }) => (
              <TableRow key={name}>
                <TableCell variant="strong">{name}</TableCell>
                {cells.map((cell, index) => (
                  <TableCell key={heads[index + 1]}>{cell}</TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function AdminEmailsPage({ note, totals, weekly, news, types }: AdminEmailsPageProps) {
  return (
    <SiteHeader isLoggedIn isAdminArea active="activity">
      <AdminSection
        section="Activity"
        pages={['Overview', 'Comments', 'Messages', 'Notifications', 'Emails', 'Shares', 'Audit log']}
        page="Emails"
        viewOnlyPages={['Messages', 'Notifications', 'Emails', 'Shares', 'Audit log']}
      >
        <div className="flex flex-col gap-4">
          {note && (
            <Alert variant="muted" role="note" className="w-fit">
              <Information />
              <AlertDescription size="sm">{note}</AlertDescription>
            </Alert>
          )}
          <div className="flex max-w-160 flex-col gap-1">
            <h1 className="font-heading text-2xl">Emails</h1>
            <p className="text-sm text-muted-foreground">
              How many of our emails arrive, and how many people open them.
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
            <div className="min-w-0 md:col-span-3">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Delivered and opened per week</CardTitle>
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
                        dataKey="delivered"
                        fill="var(--color-delivered)"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        isAnimationActive={false}
                        dataKey="opened"
                        fill="var(--color-opened)"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </div>

          <TotalsTable
            title="Latest 10 news emails"
            heads={['News', 'Sent', ...totalHeads]}
            rows={news}
            empty="No news emails yet."
          />
          <TotalsTable
            title="All emails by type"
            heads={['Type', ...totalHeads]}
            rows={types}
            empty="No emails yet."
          />
        </div>
      </AdminSection>
    </SiteHeader>
  );
}

const getTotals = (delivered: string, opened: string, notArrived: string) => [
  {
    name: 'Delivered',
    detail: "Emails that reached the person's email provider.",
    value: delivered,
  },
  {
    name: 'Opened',
    detail: 'Each email counts once. This is a rough guide, as some email apps hide opens.',
    value: opened,
  },
  { name: "Didn't arrive", detail: 'Emails that were sent back or failed.', value: notArrived },
];

const weekly = [
  { label: '30 Nov', delivered: 310, opened: 120 },
  { label: '7 Dec', delivered: 95, opened: 41 },
  { label: '14 Dec', delivered: 340, opened: 150 },
  { label: '21 Dec', delivered: 55, opened: 9 },
];

const meta = {
  title: 'Layouts/AdminEmailsPage',
  component: AdminEmailsPage,
  args: {
    totals: getTotals('800', '320', '9'),
    weekly,
    news: [
      { name: 'New machines for small spaces', cells: ['15 Dec 2026', '250', '125 (50%)', '190', '4'] },
      { name: 'Meet the people behind the map', cells: ['1 Dec 2026', '250', '100 (40%)', '142', '3'] },
    ],
    types: [
      { name: 'News', cells: ['500', '225 (45%)', '332', '7'] },
      { name: 'New comment', cells: ['200', '80 (40%)', '95', '2'] },
      { name: 'Message', cells: ['100', '15 (15%)', '18', '0'] },
    ],
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'An admin page that shows what happened to our emails, with totals first, then a chart over time, then two tables. Nothing can be changed on it. Mirrors `EmailsPage` in `src/pages/Admin/Emails` (`/admin/emails`) and its `AdminPageHeader`. News titles link to the post on the real page. Built from Alert, Card, Chart, Table and the Site header and Admin section patterns.',
      },
    },
  },
} satisfies Meta<typeof AdminEmailsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoOpens: Story = {
  args: {
    note: 'No opens recorded yet. Open tracking may be turned off.',
    totals: getTotals('800', '0', '9'),
    weekly: weekly.map((week) => ({ ...week, opened: 0 })),
    news: [],
    types: [{ name: 'New comment', cells: ['800', '0 (0%)', '0', '9'] }],
  },
};

export const Empty: Story = {
  args: {
    totals: getTotals('0', '0', '0'),
    weekly: weekly.map(({ label }) => ({ label, delivered: 0, opened: 0 })),
    news: [],
    types: [],
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
