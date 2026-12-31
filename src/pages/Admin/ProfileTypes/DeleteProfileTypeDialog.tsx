import type { ProfileType } from 'oa-shared';
import { useState } from 'react';
import { useRevalidator } from 'react-router';
import { useToast } from 'src/common/Toast/useToast';
import { adminLabels } from 'src/pages/Admin/labels';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { profileTypesService } from '@/services/profileTypesService';

interface IProps {
  profileType: ProfileType | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteProfileTypeDialog({ profileType, onOpenChange }: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const revalidator = useRevalidator();
  const toast = useToast();

  const handleDelete = () => {
    if (!profileType || submitting) {
      return;
    }

    setSubmitting(true);

    const promise = profileTypesService
      .deleteProfileType(profileType.id)
      .finally(() => setSubmitting(false));

    toast.promise(promise, {
      loading: 'Deleting profile type...',
      success: () => {
        onOpenChange(false);
        revalidator.revalidate();
        return 'Profile type deleted';
      },
      error: (error) => error.message || 'Something went wrong',
    });
  };

  return (
    <ConfirmModal
      isOpen={!!profileType}
      message={adminLabels.confirmDelete(profileType?.name ?? '')}
      confirmButtonText="Delete"
      confirmVariant="destructive"
      isSubmitting={submitting}
      handleCancel={() => onOpenChange(false)}
      handleConfirm={handleDelete}
    />
  );
}
