import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FeedbackForm, type FeedbackFormProps } from './FeedbackForm';
import { feedbackLabels } from './labels';
import { useFeedback } from './useFeedback';

interface FeedbackDialogProps {
  isOpen: boolean;
  page: string;
  onClose: () => void;
}

export function FeedbackDialogBody(props: FeedbackFormProps) {
  const isSent = props.result?.isSent;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{isSent ? feedbackLabels.sentTitle : feedbackLabels.title}</DialogTitle>
        <DialogDescription>
          {isSent ? feedbackLabels.sentDescription : feedbackLabels.description}
        </DialogDescription>
      </DialogHeader>
      {isSent ? <DialogFooter showCloseButton /> : <FeedbackForm {...props} />}
    </>
  );
}

function ConnectedDialogBody({ page }: { page: string }) {
  return <FeedbackDialogBody page={page} {...useFeedback()} />;
}

export function FeedbackDialog({ isOpen, page, onClose }: FeedbackDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()} disablePointerDismissal>
      <DialogContent size="lg" backdrop="dim" className="max-h-11/12 overflow-y-auto">
        <ConnectedDialogBody page={page} />
      </DialogContent>
    </Dialog>
  );
}
