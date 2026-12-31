import type { ChecklistStats } from 'oa-shared';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { BarList } from 'src/pages/Admin/BarList';
import { getChecklistSteps } from 'src/pages/Admin/Onboarding/checklistSteps';
import { StatCard } from 'src/pages/Admin/StatCard';
import { checklist } from 'src/pages/News/labels';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

interface IProps {
  stats: ChecklistStats;
  since: string;
}

export function OnboardingPage({ stats, since }: IProps) {
  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Onboarding"
        description="How far new members get with the checklist on the news page."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="New members"
          value={stats.members}
          detail={`Joined since ${DATE_FORMAT.format(new Date(since))}, when the checklist started. Organisations don't get it.`}
        />
        <StatCard
          title="Finished every step"
          value={stats.finished}
          detail="New members who completed all four steps."
        />
        <StatCard
          title="Closed the checklist"
          value={stats.dismissed}
          detail={`New members who chose "${checklist.done}".`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Steps completed</CardTitle>
          <CardDescription>
            The number and percentage of new members who completed each step.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {stats.members === 0 ? (
            <p className="text-sm text-muted-foreground">No new members yet.</p>
          ) : (
            <BarList items={getChecklistSteps(stats)} of={stats.members} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
