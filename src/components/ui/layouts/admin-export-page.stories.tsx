import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button';
import DownloadIcon from '../icons/download.svg?react';
import { AdminSection } from '../patterns/admin-section.stories';
import { CheckboxGroup } from '../patterns/checkbox-group.stories';
import { SectionCard } from '../patterns/section-card.stories';
import { SiteHeader } from '../patterns/site-header.stories';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table';

type AdminExportPageProps = {
  history: { date: string; exportedBy: string; rows: number }[];
};

const selectButtons = (
  <>
    <Button variant="outline" size="sm">
      Select all
    </Button>
    <Button variant="outline" size="sm">
      Select none
    </Button>
  </>
);

function AdminExportPage({ history }: AdminExportPageProps) {
  return (
    <SiteHeader isLoggedIn isAdminArea active="audience">
      <AdminSection
        section="Audience"
        pages={[
          'Overview',
          'Segments',
          'Onboarding',
          'Profiles',
          'Supporters',
          'Ambassadors',
          'Organisations',
          'Export',
          'Profile types',
          'Badges',
          'Impact',
        ]}
        page="Export"
        viewOnlyPages={['Overview', 'Segments', 'Onboarding', 'Supporters', 'Ambassadors']}
      >
        <div className="flex flex-col gap-4">
          <div className="flex max-w-160 flex-col gap-1">
            <h1 className="font-heading text-2xl">Export</h1>
            <p className="text-sm text-muted-foreground">
              Choose who and what to include, then download a CSV file. Every export is logged.
            </p>
          </div>

          <SectionCard
            title="1. Who to include"
            description="18 people match"
            actions={selectButtons}
          >
            <div className="flex flex-col gap-6">
              <CheckboxGroup
                legend="Profile type"
                options={['Member', 'Workspace', 'Machine Builder', 'Community Point']}
              />
              <CheckboxGroup legend="Badge held" options={['PRO', 'No badge']} />
            </div>
          </SectionCard>

          <SectionCard
            title="2. What to include"
            description="4 fields chosen"
            actions={
              <>
                <Button variant="outline" size="sm">
                  Standard export
                </Button>
                {selectButtons}
              </>
            }
            secondaryAction={
              <Button variant="outline" size="sm" disabled>
                Save as standard export
              </Button>
            }
          >
            <CheckboxGroup
              legend="Profile"
              options={[
                'profiles.id',
                'profiles.username',
                'auth.users.email',
                'profiles.created_at',
              ]}
            />
          </SectionCard>

          <SectionCard title="3. Download" description="A CSV file with 18 people and 4 fields.">
            <Button size="lg">
              <DownloadIcon aria-hidden="true" />
              Download CSV
            </Button>
          </SectionCard>

          <section className="flex flex-col gap-2" aria-labelledby="layout-export-history">
            <h2 id="layout-export-history" className="text-base font-semibold">
              Export history
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Exported by</TableHead>
                  <TableHead>Rows</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} variant="muted" className="h-24 text-center">
                      No exports yet. Your downloads will show here.
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map(({ date, exportedBy, rows }) => (
                    <TableRow key={date}>
                      <TableCell variant="muted">{date}</TableCell>
                      <TableCell variant="strong">
                        <button
                          type="button"
                          className="cursor-pointer text-left underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-current"
                        >
                          {exportedBy}
                        </button>
                      </TableCell>
                      <TableCell>{rows}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </section>
        </div>
      </AdminSection>
    </SiteHeader>
  );
}

const meta = {
  title: 'Layouts/AdminExportPage',
  component: AdminExportPage,
  args: {
    history: [
      { date: '17 Dec 2026, 10:30', exportedBy: 'Alex Maker', rows: 18 },
      { date: '2 Dec 2026, 14:05', exportedBy: 'Sam Builder', rows: 12 },
    ],
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'An admin page with numbered steps that end in a download, and a log of past downloads. Mirrors `UserExportPage` in `src/pages/Admin/Users/Export` (`/admin/users/export`) and its `AdminPageHeader`. Leaves out the Last active, Joined and contact filters, the field descriptions and most field groups. Built from Button, Table and the Site header, Admin section, Section card and Checkbox group patterns.',
      },
    },
  },
} satisfies Meta<typeof AdminExportPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { history: [] },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
