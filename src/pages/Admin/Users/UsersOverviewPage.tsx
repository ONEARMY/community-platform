import type { ChecklistStats, ProfileTypeCount, SupporterBadgeCount } from 'oa-shared';
import { Link } from 'react-router';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { ADMIN_SECTIONS } from 'src/pages/Admin/adminSections';
import { BarList } from 'src/pages/Admin/BarList';
import { getChecklistSteps } from 'src/pages/Admin/Onboarding/checklistSteps';
import { StatCard } from 'src/pages/Admin/StatCard';
import { WeeklyCard } from 'src/pages/Admin/WeeklyCard';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const OVERVIEW_PATH = '/admin/users';

const otherPages = ADMIN_SECTIONS.flatMap((section) =>
  section.label === 'Audience' ? section.pages.filter((page) => page.href !== OVERVIEW_PATH) : [],
);

function BarCard({
  title,
  to,
  linkText,
  children,
}: {
  title: string;
  to: string;
  linkText: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1">{children}</CardContent>
      <CardFooter className="justify-end">
        <Link to={to} className="text-sm text-muted-foreground hover:!underline">
          {linkText}
        </Link>
      </CardFooter>
    </Card>
  );
}

interface IProps {
  accounts: number;
  recentAccounts: number;
  organisationsToReview: number;
  weekly: { week_start: string; accounts: number }[];
  checklist: ChecklistStats | null;
  profileTypeCounts: ProfileTypeCount[];
  supporterBadgeCounts: SupporterBadgeCount[];
}

export function UsersOverviewPage(props: IProps) {
  const { profileTypeCounts, supporterBadgeCounts, checklist } = props;
  // A community without paid memberships has no tiers
  const hasSupporters = supporterBadgeCounts.length > 0;
  const supporters = supporterBadgeCounts.reduce((sum, badge) => sum + badge.supporter_count, 0);

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader title="Overview" description="How the community is doing." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Accounts" value={props.accounts} detail="Everyone who signed up." />
        <StatCard title="New accounts" value={props.recentAccounts} detail="In the last 30 days." />
        {hasSupporters && (
          <StatCard
            title="Supporters"
            value={supporters}
            detail="Across all tiers."
            to="/admin/supporters"
          />
        )}
        <StatCard
          title="Organisations to review"
          value={props.organisationsToReview}
          detail="Waiting for moderation."
          to="/admin/organisations"
        />
      </div>

      <WeeklyCard
        title="New accounts each week"
        weekly={props.weekly}
        config={{ accounts: { label: 'New accounts', color: 'var(--chart-1)' } }}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <BarCard title="Onboarding" to="/admin/onboarding" linkText="See onboarding">
          {checklist && checklist.members > 0 ? (
            <BarList items={getChecklistSteps(checklist)} of={checklist.members} />
          ) : (
            <p className="text-sm text-muted-foreground">No new members yet.</p>
          )}
        </BarCard>

        <BarCard title="Profile types" to="/admin/profile-types" linkText="See profile types">
          <BarList
            items={profileTypeCounts.map((type) => ({
              label: type.display_name,
              total: type.profile_count,
            }))}
            of={props.accounts}
          />
        </BarCard>

        {hasSupporters && (
          <BarCard title="Supporters by tier" to="/admin/supporters" linkText="View all">
            <BarList
              items={supporterBadgeCounts.map((badge) => ({
                label: badge.badge_name,
                total: badge.supporter_count,
              }))}
              of={supporters}
            />
          </BarCard>
        )}
      </div>

      <nav aria-label="Audience pages" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {otherPages.map((page) => (
          <Link key={page.href} to={page.href} className="text-muted-foreground hover:!underline">
            {page.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
