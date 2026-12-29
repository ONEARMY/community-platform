import { Link } from 'react-router';
import { GUIDES_PATH } from 'src/pages/Admin/Guides/guides';
import { adminLabels } from 'src/pages/Admin/labels';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';

interface IProps {
  organisationCount: number;
  projectCount: number;
  reportCount: number;
}

export function HomePage({ organisationCount, projectCount, reportCount }: IProps) {
  const isNothingWaiting = organisationCount === 0 && projectCount === 0 && reportCount === 0;

  return (
    <div className="mx-auto flex w-full max-w-192 flex-col gap-6 px-4 py-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl">Welcome to admin</h1>
        <p className="text-muted-foreground">
          Most screens here only let you find and check things. They have an eye in the menu. New to
          this? Start with{' '}
          <Link to={GUIDES_PATH} className="text-link underline">
            {adminLabels.guides}
          </Link>
          .
        </p>
      </div>

      <section aria-labelledby="needs-attention" className="flex flex-col gap-3">
        <h2 id="needs-attention" className="font-semibold">
          Needs your attention
        </h2>

        {isNothingWaiting && (
          <Card>
            <CardContent>
              <p>
                Nothing is waiting for you right now. New organisations, projects and reports will
                show here.
              </p>
            </CardContent>
          </Card>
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

          {reportCount > 0 && (
            <Card>
              <CardContent className="flex-1">
                <div className="flex flex-col gap-2">
                  <p className="flex items-baseline gap-2">
                    <span className="text-3xl font-semibold">{reportCount}</span>
                    {reportCount === 1 ? 'open report' : 'open reports'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Problems and ideas people sent us. Close each one when it's dealt with.
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button size="lg" nativeButton={false} render={<Link to="/admin/reports" />}>
                  Review reports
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
    </div>
  );
}
