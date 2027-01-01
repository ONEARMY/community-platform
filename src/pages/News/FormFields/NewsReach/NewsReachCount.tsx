import type { EmailReach } from 'oa-shared';
import { useEffect, useState } from 'react';
import { logger } from 'src/logger';
import { newsService } from 'src/services/newsService';
import { shortFormatNumber } from 'src/utils/helpers';

const COUNT_DELAY_MS = 300;

interface IProps {
  badgeIds: string[];
  reach: EmailReach;
}

type Count = { status: 'loading' | 'failed' } | { status: 'ready'; people: number };

function useReachCount({ badgeIds, reach }: IProps) {
  const [count, setCount] = useState<Count>({ status: 'loading' });
  const badges = badgeIds.join(',');

  useEffect(() => {
    if (reach === 'none') {
      return;
    }

    const controller = new AbortController();
    setCount({ status: 'loading' });

    const timer = setTimeout(async () => {
      try {
        const people = await newsService.getReachCount(
          badges ? badges.split(',') : [],
          reach,
          controller.signal,
        );
        setCount({ status: 'ready', people });
      } catch (error) {
        if (!controller.signal.aborted) {
          logger.error(error);
          setCount({ status: 'failed' });
        }
      }
    }, COUNT_DELAY_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [badges, reach]);

  return count;
}

export function NewsReachCount(props: IProps) {
  const count = useReachCount(props);

  return (
    <p
      role="status"
      data-cy="news-reach-count"
      className="rounded-banner bg-softblue px-3 py-2 text-base"
    >
      {props.reach === 'none' ? (
        'No email. The post is only on the platform.'
      ) : (
        <>
          {count.status === 'loading' && 'Counting readers…'}
          {count.status === 'failed' &&
            "We couldn't count the readers. You can still publish your news."}
          {count.status === 'ready' && (
            <>
              This email goes to <strong>{shortFormatNumber(count.people)}</strong>{' '}
              {count.people === 1 ? 'person' : 'people'}.
            </>
          )}
        </>
      )}
    </p>
  );
}
