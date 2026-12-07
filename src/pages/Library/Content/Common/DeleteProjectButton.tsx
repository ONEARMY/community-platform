import { observer } from 'mobx-react';
import { Button } from 'oa-components';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { trackEvent } from 'src/common/Analytics';
import { useToast } from 'src/common/Toast';
import { logger } from 'src/logger';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { libraryService } from '../../library.service';

const DELETE = 'Delete';

type DeleteProjectButtonProps = {
  id: number;
};

const DeleteProjectButton = observer(({ id }: DeleteProjectButtonProps) => {
  const toast = useToast();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    setShowDeleteModal(false);
    const promise = libraryService.deleteProject(id);

    toast.promise(promise, {
      loading: 'Deleting project…',
      success: () => {
        trackEvent({
          category: 'projects',
          action: 'deleted',
          label: `Project ID: ${id}`,
        });
        navigate('/library');
        return {
          message: 'Project deleted.',
        };
      },
      error: (error) => {
        logger.error(error);
        setIsDeleting(false);
        return `Error: ${error.message}`;
      },
    });
  };

  return (
    <>
      <Button
        type="button"
        data-cy="Project: delete button"
        variant="destructive"
        disabled={isDeleting}
        sx={{ justifyContent: 'center' }}
        onClick={() => setShowDeleteModal(true)}
      >
        {DELETE}
      </Button>

      <ConfirmModal
        key={id}
        isOpen={showDeleteModal}
        message="Delete this project? This can't be undone."
        confirmButtonText={DELETE}
        handleCancel={() => setShowDeleteModal(false)}
        handleConfirm={handleDelete}
        confirmVariant="destructive"
      />
    </>
  );
});

export default DeleteProjectButton;
