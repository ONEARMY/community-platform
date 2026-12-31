import type { AdminActivityItem, AdminActivityType, AdminProfileActivity } from 'oa-shared';
import { ADMIN_ACTIVITY_TYPES } from 'oa-shared';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ContentStateBadge } from 'src/pages/Admin/ContentStateBadge';
import { adminProfileService } from 'src/services/adminProfileService';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { Spinner } from '@/components/ui/spinner';
import { Facts, Section } from './UserOverview';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

const TYPE_LABELS: Record<AdminActivityType, string> = {
  comments: 'Comments',
  questions: 'Questions',
  projects: 'Projects',
  research: 'Research',
  remakes: 'Remakes',
  news: 'News',
};

function ActivityItem({ item }: { item: AdminActivityItem }) {
  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex items-start justify-between gap-3">
        {item.link ? (
          <Link to={item.link} className="line-clamp-2 underline wrap-anywhere">
            {item.title}
          </Link>
        ) : (
          <span className="line-clamp-2 wrap-anywhere">{item.title}</span>
        )}
        {(item.isDraft || item.deleted) && (
          <ContentStateBadge isDraft={item.isDraft} deleted={item.deleted} />
        )}
      </div>
      <div className="flex justify-between gap-3 text-sm text-muted-foreground">
        <span className="wrap-anywhere">{item.context}</span>
        <span className="shrink-0">{DATE_FORMAT.format(new Date(item.createdAt))}</span>
      </div>
    </li>
  );
}

export function ActivityTab({ profileId }: { profileId: number }) {
  const [query, setQuery] = useState<{ type: AdminActivityType | null; page: number }>({
    type: null,
    page: 1,
  });
  const [activity, setActivity] = useState<AdminProfileActivity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    setHasError(false);

    adminProfileService
      .getActivity(profileId, query.type, query.page)
      .then((result) => {
        if (isCurrent) {
          setActivity(result);
          setIsLoading(false);
        }
      })
      .catch(() => isCurrent && setHasError(true));

    return () => {
      isCurrent = false;
    };
  }, [profileId, query]);

  if (hasError) {
    return <p role="alert">We couldn't load the activity. Close this and try again.</p>;
  }

  if (!activity) {
    return <Spinner />;
  }

  const selected = query.type ?? activity.type;
  const { totals } = activity;

  return (
    <div className="flex flex-col gap-5">
      {activity.type ? (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            {ADMIN_ACTIVITY_TYPES.filter((type) => activity.counts[type]).map((type) => (
              <Button
                key={type}
                size="sm"
                variant={type === selected ? 'default' : 'outline'}
                aria-pressed={type === selected}
                onClick={() => setQuery({ type, page: 1 })}
              >
                {TYPE_LABELS[type]} {activity.counts[type]}
              </Button>
            ))}
          </div>
          {isLoading ? (
            <Spinner />
          ) : (
            <>
              <ul className="divide-y">
                {activity.items.map((item) => (
                  <ActivityItem key={item.id} item={item} />
                ))}
              </ul>
              <Pagination
                page={query.page}
                totalPages={activity.totalPages}
                onPageChange={(page) => setQuery({ type: activity.type, page })}
              />
            </>
          )}
        </div>
      ) : (
        <p>Nothing posted yet.</p>
      )}
      <Section title="Also">
        <Facts
          facts={[
            { label: 'Messages sent', value: totals.messages },
            { label: 'Marked useful', value: totals.useful },
            { label: 'Following', value: totals.following },
            { label: 'Files downloaded', value: totals.downloads },
          ]}
        />
      </Section>
    </div>
  );
}
