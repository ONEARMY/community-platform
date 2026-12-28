import type { AdminQuestion } from 'oa-shared';
import { useState } from 'react';
import { useRevalidator } from 'react-router';
import { useToast } from 'src/common/Toast/useToast';
import { adminLabels } from 'src/pages/Admin/labels';
import { questionService } from 'src/services/questionService';
import { ConfirmModal } from '@/components/ui/confirm-modal';

interface IProps {
  question: AdminQuestion | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteQuestionDialog({ question, onOpenChange }: IProps) {
  const [submitting, setSubmitting] = useState(false);
  const revalidator = useRevalidator();
  const toast = useToast();

  const handleDelete = () => {
    if (!question || submitting) {
      return;
    }

    setSubmitting(true);

    const promise = questionService.deleteQuestion(question.id).finally(() => setSubmitting(false));

    toast.promise(promise, {
      loading: 'Deleting question...',
      success: () => {
        onOpenChange(false);
        revalidator.revalidate();
        return 'Question deleted';
      },
      error: (error) => error.message || 'Something went wrong',
    });
  };

  return (
    <ConfirmModal
      isOpen={!!question}
      message={adminLabels.confirmDelete(question?.title ?? '')}
      confirmButtonText="Delete"
      confirmVariant="destructive"
      isSubmitting={submitting}
      handleCancel={() => onOpenChange(false)}
      handleConfirm={handleDelete}
    />
  );
}
