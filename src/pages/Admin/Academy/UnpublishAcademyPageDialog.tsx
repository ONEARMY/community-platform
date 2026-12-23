import { ConfirmModal } from '@/components/ui/confirm-modal';
import { academyLabels } from './labels';

interface IProps {
  isOpen: boolean;
  name: string;
  subpageCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function UnpublishAcademyPageDialog({
  isOpen,
  name,
  subpageCount,
  onCancel,
  onConfirm,
}: IProps) {
  return (
    <ConfirmModal
      isOpen={isOpen}
      message={`Unpublish ${name}?`}
      confirmButtonText={academyLabels.unpublish}
      handleCancel={onCancel}
      handleConfirm={onConfirm}
      width={440}
    >
      <p>
        It becomes a draft that only admins can see. Links to it will stop working until you publish
        it again.
      </p>
      {subpageCount > 0 && (
        <p>
          Its subpages leave the readers' menu too. Published ones still open from their address.
        </p>
      )}
    </ConfirmModal>
  );
}
