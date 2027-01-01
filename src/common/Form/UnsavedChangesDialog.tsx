import { useCallback } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router';
import { ConfirmModal } from '@/components/ui/confirm-modal';

/**
 * When places inside a react-final-form <Form> element watches for form pristine/dirty
 * change and handles router and window confirmation if form contains changes
 **/
type IProps = {
  hasChanges: boolean;
};

export const UnsavedChangesDialog = ({ hasChanges }: IProps) => {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => hasChanges && currentLocation !== nextLocation,
  );

  useBeforeUnload(
    useCallback(
      (event) => {
        if (hasChanges) {
          event.preventDefault();
        }
      },
      [hasChanges],
    ),
  );

  return (
    <ConfirmModal
      isOpen={blocker.state === 'blocked'}
      message="You have unsaved changes. Leave this page anyway?"
      confirmButtonText="Leave"
      handleCancel={() => blocker.reset && blocker.reset()}
      handleConfirm={() => blocker.proceed && blocker.proceed()}
    />
  );
};
