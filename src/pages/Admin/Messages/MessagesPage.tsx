import { useState } from 'react';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { MemberName } from 'src/pages/Admin/MemberName';
import { shortFormatNumber } from 'src/utils/helpers';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePageHref } from '@/hooks/use-page-href';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

interface MessageProfile {
  id?: number;
  username: string | null;
  displayName: string;
}

export interface AdminMessage {
  id: number;
  message: string;
  createdAt: string;
  sender: MessageProfile | null;
  receiver: MessageProfile | null;
}

export interface MessagesPageProps {
  messages: AdminMessage[];
  page: number;
  totalPages: number;
  totalCount: number;
}

function ProfileName({ profile }: { profile: MessageProfile | null }) {
  if (!profile) {
    return <span className="text-muted-foreground">-</span>;
  }

  return <MemberName id={profile.id} name={profile.displayName} />;
}

export function MessagesPage({ messages, page, totalPages, totalCount }: MessagesPageProps) {
  const getPageHref = usePageHref();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isShown, setIsShown] = useState(false);
  const selected = messages.find((message) => message.id === selectedId) ?? messages[0];

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader title="Messages" description="Private messages between members.">
        <span className="text-sm text-muted-foreground">
          Total: {shortFormatNumber(totalCount)}
        </span>
      </AdminPageHeader>

      {isShown ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sender</TableHead>
                  <TableHead>Receiver</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Sent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} variant="muted" className="h-24 text-center">
                      No messages found.
                    </TableCell>
                  </TableRow>
                ) : (
                  messages.map((message) => (
                    <TableRow
                      key={message.id}
                      className="cursor-pointer"
                      data-state={message.id === selected?.id ? 'selected' : undefined}
                      onClick={() => setSelectedId(message.id)}
                    >
                      <TableCell variant="strong">
                        <ProfileName profile={message.sender} />
                      </TableCell>
                      <TableCell>
                        <ProfileName profile={message.receiver} />
                      </TableCell>
                      <TableCell truncate className="max-w-xs">
                        <button
                          type="button"
                          aria-pressed={message.id === selected?.id}
                          className="w-full truncate text-left"
                        >
                          {message.message}
                        </button>
                      </TableCell>
                      <TableCell variant="muted">
                        {DATE_FORMAT.format(new Date(message.createdAt))}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
          </div>

          {selected && (
            <Card className="h-fit" aria-label="Selected message">
              <CardHeader>
                <CardTitle>
                  <span className="flex flex-wrap gap-1">
                    <ProfileName profile={selected.sender} />
                    <span className="text-muted-foreground">to</span>
                    <ProfileName profile={selected.receiver} />
                  </span>
                </CardTitle>
                <CardDescription>
                  {DATE_TIME_FORMAT.format(new Date(selected.createdAt))}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap wrap-break-word text-sm">{selected.message}</p>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <Card className="max-w-160">
          <CardContent>
            <p>
              These are private messages between members. Only open this to deal with a report of
              abuse or spam.
            </p>
          </CardContent>
          <CardFooter>
            <Button size="lg" onClick={() => setIsShown(true)}>
              Show messages
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
