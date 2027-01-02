import { Button } from '@/components/ui/button';
import ChevronLeft from '@/components/ui/icons/chevron-left.svg?react';

type DraftButtonProps = {
  showDrafts: boolean;
  draftCount?: number;
  handleShowDrafts: () => void;
};

const DraftButton = ({ showDrafts, draftCount, handleShowDrafts }: DraftButtonProps) => {
  if (!draftCount) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="lg"
      data-cy="my-drafts"
      onClick={() => handleShowDrafts()}
    >
      {showDrafts && <ChevronLeft data-icon="inline-start" aria-hidden="true" />}
      {showDrafts ? <>Back to list</> : <>My drafts {draftCount ? `(${draftCount})` : ''}</>}
    </Button>
  );
};

export default DraftButton;
