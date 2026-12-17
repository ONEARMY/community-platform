import Main from 'src/pages/common/Layout/Main';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface IProps {
  title: string | null;
  bodyHtml: string;
}

export function NativeAcademyPage({ title, bodyHtml }: IProps) {
  const hasContent = Boolean(title || bodyHtml);

  return (
    <Main style={{ flex: 1 }}>
      <div className="mx-auto w-full max-w-4xl px-4 py-8">
        {hasContent ? (
          <Card variant="outline">
            <CardContent className="p-6 md:p-8">
              {title && (
                <h1 className="mb-6 text-2xl font-bold md:text-3xl" data-cy="academy-title">
                  {title}
                </h1>
              )}
              {bodyHtml && (
                <div
                  className="prose max-w-none dark:prose-invert"
                  data-cy="academy-content"
                  dangerouslySetInnerHTML={{ __html: bodyHtml }}
                />
              )}
            </CardContent>
          </Card>
        ) : (
          <Card variant="outline">
            <CardHeader className="items-center text-center">
              <h1 className="text-xl font-semibold">No Academy content yet</h1>
            </CardHeader>
            <CardContent variant="muted" className="text-center">
              <p className="text-sm text-muted-foreground">
                Check back soon for new learning resources.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Main>
  );
}

