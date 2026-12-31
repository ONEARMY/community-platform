import type { Banner } from 'oa-shared';
import { useState } from 'react';
import { useRevalidator } from 'react-router';
import { useToast } from 'src/common/Toast/useToast';
import { bannerService } from 'src/pages/common/banner.service';
import { ConfirmModal } from '@/components/ui/confirm-modal';

interface IProps {
  banner: Banner | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteBannerDialog({ banner, onOpenChange }: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const revalidator = useRevalidator();
  const toast = useToast();

  const handleDelete = () => {
    if (!banner || submitting) {
      return;
    }

    setSubmitting(true);

    const promise = bannerService.deleteBanner(banner.id).finally(() => setSubmitting(false));

    toast.promise(promise, {
      loading: 'Deleting banner...',
      success: () => {
        onOpenChange(false);
        revalidator.revalidate();
        return 'Banner deleted';
      },
      error: (error) => error.message || 'Something went wrong',
    });
  };

  return (
    <ConfirmModal
      isOpen={!!banner}
      message="Delete the banner?"
      confirmButtonText="Delete"
      confirmVariant="destructive"
      isSubmitting={submitting}
      handleCancel={() => onOpenChange(false)}
      handleConfirm={handleDelete}
    >
      <p>It will no longer be shown on the site.</p>
    </ConfirmModal>
  );
}
