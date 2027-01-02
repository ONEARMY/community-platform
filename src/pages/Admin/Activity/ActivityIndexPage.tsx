import type { AdminActivityCounts } from 'src/services/adminCountsService.server';
import { AdminSectionIndex } from '../AdminSectionIndex';
import { CountFact } from '../CountFact';

interface IProps {
  counts: AdminActivityCounts;
}

export function ActivityIndexPage({ counts }: IProps) {
  return (
    <AdminSectionIndex
      section="Activity"
      description="What's been going on. All numbers are for the last 7 days."
      facts={{
        '/admin/comments': { main: <CountFact count={counts.comments} one="new" /> },
        '/admin/messages': { main: <CountFact count={counts.messages} one="sent" /> },
        '/admin/notifications': {
          main: <CountFact count={counts.notifications} one="sent" />,
          extra: (
            <span className="text-muted-foreground">
              <CountFact count={counts.notificationsRead} one="read" />
            </span>
          ),
        },
        '/admin/emails': {
          main: <CountFact count={counts.emails} one="sent" />,
          extra: (
            <span className="text-muted-foreground">
              <CountFact count={counts.emailsOpened} one="opened" />
            </span>
          ),
        },
        '/admin/activity/grow': {
          main: <CountFact count={counts.shares} one="share" many="shares" />,
          extra: (
            <span className="text-muted-foreground">
              <CountFact count={counts.visits} one="opened" />
            </span>
          ),
        },
        '/admin/audit-log': {
          main: <CountFact count={counts.auditChanges} one="change" many="changes" />,
        },
      }}
    />
  );
}
