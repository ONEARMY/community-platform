import { Button } from 'oa-components';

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
      icon={showDrafts ? 'arrow-back' : undefined}
      data-cy="my-drafts"
      onClick={() => handleShowDrafts()}
    >
      {showDrafts ? <>Back to list</> : <>My drafts {draftCount ? `(${draftCount})` : ''}</>}
    </Button>
  );
};

export default DraftButton;
