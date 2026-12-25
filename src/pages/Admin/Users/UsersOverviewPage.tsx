import type { ProfileTypeCount, SupporterBadgeCount } from 'oa-shared';
import { Link } from 'react-router';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-2xl font-semibold">{value}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

interface IProps {
  profileTypeCounts: ProfileTypeCount[];
  supporterBadgeCounts: SupporterBadgeCount[];
}

export function UsersOverviewPage({ profileTypeCounts, supporterBadgeCounts }: IProps) {
  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Overview"
        description="How many people have each profile type and supporter badge."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>Profile type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {profileTypeCounts.map((profileType) => (
                <StatTile
                  key={profileType.profile_type_id}
                  label={profileType.display_name}
                  value={profileType.profile_count}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="h-full">
          <CardHeader>
            <CardTitle>Supporters</CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {supporterBadgeCounts.map((badge) => (
                <StatTile
                  key={badge.badge_id}
                  label={badge.badge_name}
                  value={badge.supporter_count}
                />
              ))}
            </div>
          </CardContent>
          <CardFooter className="justify-end">
            <Link to="/admin/supporters" className="text-sm text-muted-foreground hover:!underline">
              View all
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
