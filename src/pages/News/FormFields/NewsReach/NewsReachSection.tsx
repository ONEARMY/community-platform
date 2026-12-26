import type { NewsFormData } from 'oa-shared';
import { useFormState } from 'react-final-form';
import Contact from '@/components/ui/icons/contact.svg?react';
import { HAS_FREE_FOLLOWERS } from '../../constants';
import { EmailGuideDialog } from '../../EmailGuideDialog';
import { getBadgeIds } from './getBadgeIds';
import { NewsReachCount } from './NewsReachCount';
import { NewsReadersField } from './NewsReadersField';
import { NewsSizeField } from './NewsSizeField';

export function NewsReachSection({ isPublished }: { isPublished: boolean }) {
  const { values } = useFormState<NewsFormData>({ subscription: { values: true } });

  return (
    <div
      data-cy="news-reach"
      className="-mx-4 flex flex-col gap-4 border-y-2 border-outline bg-softyellow p-4"
    >
      <div className="flex flex-col gap-2 rounded-card-flat border-2 border-outline bg-background p-3">
        <p className="flex items-center gap-3 text-sm">
          <Contact className="size-5 shrink-0" aria-hidden="true" />
          Small updates email members on All updates, monthly updates email every member, big
          moments email everyone.
        </p>
        <EmailGuideDialog />
      </div>

      <NewsReadersField disabled={isPublished} />
      <NewsSizeField disabled={isPublished} />

      {isPublished && (
        <p className="text-sm text-grey">You can't change this after the news is published.</p>
      )}
      {!isPublished && values.contentReach && (
        <NewsReachCount badgeIds={getBadgeIds(values.profileBadges)} reach={values.contentReach} />
      )}
      {HAS_FREE_FOLLOWERS && (
        <p className="text-sm text-grey">A members-only post never emails free followers.</p>
      )}
    </div>
  );
}
