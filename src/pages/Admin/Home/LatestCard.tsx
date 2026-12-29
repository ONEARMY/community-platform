import { Link } from 'react-router';
import { ADMIN_SECTIONS } from 'src/pages/Admin/adminSections';
import type { AdminLatestPost } from 'src/services/adminLatestService.server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DisplayDate } from '@/components/ui/display-date';
import { Skeleton } from '@/components/ui/skeleton';

const TYPE_NAMES: Record<AdminLatestPost['type'], string> = {
  news: 'News',
  projects: 'Project',
  questions: 'Question',
  remakes: 'Remake',
  research: 'Research',
};

const ICONS = new Map(
  ADMIN_SECTIONS.flatMap(({ pages }) => pages.map(({ href, icon }) => [href, icon])),
);

function LatestPost({ post }: { post: AdminLatestPost }) {
  const Icon = ICONS.get(`/admin/${post.type}`);
  const type = TYPE_NAMES[post.type];

  return (
    <li className="relative flex items-center gap-3 py-3 first:pt-0 last:pb-0 has-focus-visible:rounded-md has-focus-visible:ring-3 has-focus-visible:ring-ring">
      {Icon && <Icon aria-hidden="true" className="size-5 shrink-0" />}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          to={post.href}
          className="truncate font-medium outline-none after:absolute after:inset-0 hover:underline"
        >
          {post.title}
        </Link>
        <span className="truncate text-sm text-muted-foreground">
          {post.author ? `${type} by ${post.author}` : type}
        </span>
      </div>
      <DisplayDate
        createdAt={post.publishedAt}
        showLabel={false}
        variant="muted"
        className="shrink-0"
      />
    </li>
  );
}

interface IProps {
  posts?: AdminLatestPost[];
}

export function LatestCard({ posts }: IProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Latest</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!posts ? (
          <Skeleton className="h-74" />
        ) : posts.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing published yet. New posts will show here.
          </p>
        ) : (
          <ul className="divide-y">
            {posts.map((post) => (
              <LatestPost key={`${post.type}-${post.id}`} post={post} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
