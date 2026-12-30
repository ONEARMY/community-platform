import type { AcademyPageSummary } from 'oa-shared';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { academyLabels, getPageName } from './labels';

const NAMED_SUBPAGES = 3;

const listNames = new Intl.ListFormat('en-GB', { type: 'conjunction' });

const describeSubpages = (subpages: AcademyPageSummary[]) => {
  const names = subpages.slice(0, NAMED_SUBPAGES).map(getPageName);
  const hiddenCount = subpages.length - names.length;
  const list = listNames.format(hiddenCount ? [...names, `${hiddenCount} more`] : names);

  return subpages.length === 1
    ? `Its subpage, ${list}, moves up a level.`
    : `Its ${subpages.length} subpages move up a level: ${list}.`;
};

interface IProps {
  page: AcademyPageSummary | null;
  subpages: AcademyPageSummary[];
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteAcademyPageDialog({ page, subpages, onCancel, onConfirm }: IProps) {
  return (
    <ConfirmModal
      isOpen={page !== null}
      message={page ? `Delete ${getPageName(page)}?` : ''}
      confirmButtonText={academyLabels.deletePage}
      confirmVariant="destructive"
      handleCancel={onCancel}
      handleConfirm={onConfirm}
      width={440}
    >
      <p>
        {page?.isDraft
          ? 'You can restore this draft from the deleted pages.'
          : 'Readers will no longer see this page, and links to it will stop working. You can restore it from the deleted pages.'}
      </p>
      {subpages.length > 0 && <p>{describeSubpages(subpages)}</p>}
    </ConfirmModal>
  );
}
