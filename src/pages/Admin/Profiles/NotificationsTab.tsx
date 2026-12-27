import type { AdminProfileNotification, NotificationActionType } from 'oa-shared';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { adminProfileService } from 'src/services/adminProfileService';
import { Pagination } from '@/components/ui/pagination';
import { Spinner } from '@/components/ui/spinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { fieldId, ProfileSelect } from './fields';

const ALL = 'all';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

const TYPE_OPTIONS: {
  value: NotificationActionType | typeof ALL;
  label: string;
  empty: string;
}[] = [
  { value: 'newNews', label: 'News', empty: 'No news notifications yet.' },
  { value: ALL, label: 'All types', empty: 'No notifications yet.' },
  { value: 'newComment', label: 'Comments', empty: 'No comment notifications yet.' },
  { value: 'newReply', label: 'Replies', empty: 'No reply notifications yet.' },
  { value: 'newContent', label: 'Research updates', empty: 'No research notifications yet.' },
];

const TYPE_LABELS: Record<NotificationActionType, string> = {
  newNews: 'News',
  newComment: 'Comment',
  newReply: 'Reply',
  newContent: 'Research update',
};

const UNTITLED: Record<NotificationActionType, string> = {
  newNews: 'News post',
  newComment: 'New comment',
  newReply: 'Reply to a comment',
  newContent: 'New research update',
};

type Log = { notifications: AdminProfileNotification[]; totalPages: number };

function NotificationTitle({ notification }: { notification: AdminProfileNotification }) {
  const title = notification.title || UNTITLED[notification.actionType];

  if (notification.isDeleted) {
    return <span className="text-muted-foreground">{title} (deleted)</span>;
  }

  return notification.link ? (
    <Link to={notification.link} className="underline">
      {title}
    </Link>
  ) : (
    title
  );
}

export function NotificationsTab({ profileId }: { profileId: number }) {
  const [filter, setFilter] = useState(TYPE_OPTIONS[0]);
  const [page, setPage] = useState(1);
  const [log, setLog] = useState<Log | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setHasError(false);

    adminProfileService
      .getNotifications(profileId, filter.value === ALL ? null : filter.value, page)
      .then((result) => isCurrent && setLog(result))
      .catch(() => isCurrent && setHasError(true));

    return () => {
      isCurrent = false;
    };
  }, [profileId, filter, page]);

  const changeFilter = (value: string) => {
    setFilter(TYPE_OPTIONS.find((option) => option.value === value) ?? TYPE_OPTIONS[0]);
    setPage(1);
    setLog(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="w-48">
          <ProfileSelect<string>
            id={fieldId('notification-type')}
            label="Show"
            options={TYPE_OPTIONS}
            value={filter.value}
            onChange={changeFilter}
          />
        </div>
        <span className="text-muted-foreground">Newest first</span>
      </div>

      {hasError ? (
        <p role="alert">We couldn't load the notifications. Close this and try again.</p>
      ) : !log ? (
        <Spinner />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Read</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {log.notifications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} variant="muted" className="h-24 text-center">
                    {filter.empty}
                  </TableCell>
                </TableRow>
              ) : (
                log.notifications.map((notification) => (
                  <TableRow key={notification.id}>
                    <TableCell variant="muted">
                      {DATE_FORMAT.format(new Date(notification.createdAt))}
                    </TableCell>
                    <TableCell>{TYPE_LABELS[notification.actionType]}</TableCell>
                    <TableCell className="w-full whitespace-normal">
                      <NotificationTitle notification={notification} />
                    </TableCell>
                    <TableCell>{notification.isRead ? 'Yes' : 'No'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <Pagination page={page} totalPages={log.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
