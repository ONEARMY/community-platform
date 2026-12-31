import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Avatar, AvatarFallback } from '../avatar';
import { Badge } from '../badge';
import { Button } from '../button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs';

type Fact = { label: string; value: string; isWide?: boolean };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h3 className="font-medium">{title}</h3>
      {children}
    </section>
  );
}

function Facts({ facts }: { facts: Fact[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 rounded-md bg-muted p-3 sm:grid-cols-4">
      {facts.map(({ label, value, isWide }) => (
        <div key={label} className={isWide ? 'col-span-2' : undefined}>
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type ActivityItemProps = { title: string; context: string; date: string; link?: string };

function ActivityItem({ title, context, date, link }: ActivityItemProps) {
  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex items-start justify-between gap-3">
        {link ? (
          <a href={link} className="line-clamp-2 underline wrap-anywhere">
            {title}
          </a>
        ) : (
          <span className="line-clamp-2 wrap-anywhere">{title}</span>
        )}
        {!link && <Badge variant="destructive">Deleted</Badge>}
      </div>
      <div className="flex justify-between gap-3 text-sm text-muted-foreground">
        <span className="wrap-anywhere">{context}</span>
        <span className="shrink-0">{date}</span>
      </div>
    </li>
  );
}

type AdminUserPanelProps = {
  name: string;
  username?: string;
};

function AdminUserPanel({ name, username }: AdminUserPanelProps) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <button
            type="button"
            className="cursor-pointer underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-current"
          />
        }
      >
        {name}
      </SheetTrigger>
      <SheetContent size="lg">
        <SheetHeader className="-mb-4">
          <div className="flex items-center gap-3 pr-8">
            <Avatar>
              <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <SheetTitle className="wrap-anywhere">{name}</SheetTitle>
              {username && (
                <p className="text-sm text-muted-foreground wrap-anywhere">@{username}</p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Member</Badge>
            <Badge variant="outline">admin</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">Edit</Button>
            <a href="#profile" className="underline">
              See live profile
            </a>
            <a href="#audit-log" className="underline">
              Audit log
            </a>
          </div>
        </SheetHeader>
        <Tabs defaultValue="overview" className="min-h-0 flex-1">
          <TabsList variant="line" className="mx-3 mb-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>
          <div className="flex min-h-0 flex-1 flex-col border-t">
            <TabsContent value="overview" className="overflow-y-auto">
              <div className="flex flex-col gap-5 p-4">
                <Section title="Account">
                  <Facts
                    facts={[
                      { label: 'Email', value: 'precious@example.com', isWide: true },
                      { label: 'Email confirmed', value: 'Yes' },
                      { label: 'Last sign in', value: 'Never' },
                    ]}
                  />
                </Section>
                <Section title="Membership">
                  <p>No membership.</p>
                </Section>
                <Section title="Access">
                  <Facts
                    facts={[
                      { label: 'Roles', value: 'admin' },
                      { label: 'Contactable', value: 'Yes' },
                      { label: 'Blocked from messaging', value: 'No' },
                      { label: 'Donations', value: 'Off' },
                    ]}
                  />
                </Section>
              </div>
            </TabsContent>
            <TabsContent value="activity" className="overflow-y-auto">
              <div className="flex flex-col gap-5 p-4">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" aria-pressed>
                      Comments 2
                    </Button>
                    <Button size="sm" variant="outline" aria-pressed={false}>
                      Projects 1
                    </Button>
                  </div>
                  <ul className="divide-y">
                    <ActivityItem
                      title="We shred PP caps here, happy to share the settings."
                      context="On the question &quot;How do you shred bottle caps?&quot;"
                      date="12 Dec 2026"
                      link="#comment"
                    />
                    <ActivityItem
                      title="Try a finer mesh."
                      context="On the project &quot;Desk organiser&quot;"
                      date="3 Dec 2026"
                    />
                  </ul>
                </div>
                <Section title="Also">
                  <Facts
                    facts={[
                      { label: 'Messages sent', value: '4' },
                      { label: 'Marked useful', value: '7' },
                      { label: 'Following', value: '3' },
                      { label: 'Files downloaded', value: '1' },
                    ]}
                  />
                </Section>
              </div>
            </TabsContent>
            <TabsContent value="notifications" className="overflow-y-auto">
              <p className="p-4">No notifications yet.</p>
            </TabsContent>
          </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}

const meta = {
  title: 'Patterns/AdminUserPanel',
  component: AdminUserPanel,
  args: { name: 'Precious Maker', username: 'precious_maker' },
  parameters: {
    docs: {
      description: {
        component:
          'The panel that opens when an admin clicks a person’s name on any admin page. It opens in view mode, with Overview, Activity and Notifications. Mirrors `UserPanel` and `MemberName` in `src/pages/Admin`. The edit form and most Overview sections are left out. Built from Sheet, Avatar, Badge, Button and Tabs.',
      },
    },
  },
} satisfies Meta<typeof AdminUserPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoUsername: Story = {
  args: { name: 'No name yet', username: undefined },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
