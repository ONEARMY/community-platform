import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { type AdminHomeOverview, adminHomeService } from 'src/services/adminHomeService';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { LatestCard } from './LatestCard';
import { ShortcutsCard } from './ShortcutsCard';
import { WeekCards } from './WeekCards';

interface IProps {
  organisationCount: number;
  projectCount: number;
}

export function HomePage({ organisationCount, projectCount }: IProps) {
  const [overview, setOverview] = useState<AdminHomeOverview | null>(null);
  const [hasError, setHasError] = useState(false);
  const isNothingWaiting = organisationCount === 0 && projectCount === 0;

  useEffect(() => {
    let isCurrent = true;

    adminHomeService
      .getOverview()
      .then((result) => isCurrent && setOverview(result))
      .catch(() => isCurrent && setHasError(true));

    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-192 flex-col gap-6 px-4 py-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl">Welcome to admin</h1>
        <p className="text-muted-foreground">Here's what's happening in your community.</p>
      </div>

      <section aria-labelledby="needs-attention" className="flex flex-col gap-3">
        <h2 id="needs-attention" className="font-semibold">
          Needs your attention
        </h2>

        {isNothingWaiting && (
          <p className="text-muted-foreground">Nothing is waiting for you right now.</p>
        )}

        <div className="grid gap-4 empty:hidden sm:grid-cols-2">
          {organisationCount > 0 && (
            <Card>
              <CardContent className="flex-1">
                <div className="flex flex-col gap-2">
                  <p className="flex items-baseline gap-2">
                    <span className="text-3xl font-semibold">{organisationCount}</span>
                    {organisationCount === 1 ? 'organisation to review' : 'organisations to review'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    They won't show on the map until you accept them. If you send one back, they'll
                    see your feedback.
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  size="lg"
                  nativeButton={false}
                  render={<Link to="/admin/organisations?status=awaiting-moderation" />}
                >
                  Review organisations
                </Button>
              </CardFooter>
            </Card>
          )}

          {projectCount > 0 && (
            <Card>
              <CardContent className="flex-1">
                <div className="flex flex-col gap-2">
                  <p className="flex items-baseline gap-2">
                    <span className="text-3xl font-semibold">{projectCount}</span>
                    {projectCount === 1
                      ? 'project awaiting moderation'
                      : 'projects awaiting moderation'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    They're hidden from the library until accepted. You can't accept them here yet,
                    so ask a developer.
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  variant="outline"
                  size="lg"
                  nativeButton={false}
                  render={<Link to="/admin/projects?status=awaiting-moderation" />}
                >
                  See projects
                </Button>
              </CardFooter>
            </Card>
          )}
        </div>
      </section>

      {hasError ? (
        <Alert variant="destructive">
          <AlertDescription>
            We couldn't load this week's numbers and the latest posts. Refresh the page to try
            again.
          </AlertDescription>
        </Alert>
      ) : (
        <section aria-labelledby="this-week" className="flex flex-col gap-3">
          <h2 id="this-week" className="font-semibold">
            This week
          </h2>
          <WeekCards counts={overview?.weekCounts} />
        </section>
      )}

      <div className="grid items-start gap-4 sm:grid-cols-5">
        {!hasError && (
          <div className="min-w-0 sm:col-span-3">
            <LatestCard posts={overview?.latestPosts} />
          </div>
        )}
        <div className="sm:col-span-2">
          <ShortcutsCard />
        </div>
      </div>
    </div>
  );
}
