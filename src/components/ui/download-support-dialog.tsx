import { useState } from 'react';
import { Link } from 'react-router';
import { Button, buttonVariants } from './button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from './dialog';
import { DonationWidget } from './donation-request-modal';

const DONATE = 'Donate to creator';

interface DownloadSupportContentProps {
  description?: string;
  donationUrl?: string;
  memberUrl?: string;
  onSupportClick?: () => void;
}

export interface DownloadSupportDialogProps extends DownloadSupportContentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function DownloadSupportContent({
  description,
  donationUrl,
  memberUrl,
  onSupportClick,
}: DownloadSupportContentProps) {
  const [isDonating, setIsDonating] = useState(false);

  if (isDonating && donationUrl) {
    return (
      <>
        <div className="pr-8">
          <DialogTitle size="lg">{DONATE}</DialogTitle>
        </div>
        <DonationWidget src={donationUrl} />
      </>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 px-2 py-6 text-center sm:px-6">
      <DialogTitle size="lg">Your download has started, support the mission</DialogTitle>
      {description && <DialogDescription size="lg">{description}</DialogDescription>}
      <div className="flex flex-col items-center gap-2">
        {donationUrl && (
          <Button
            size="lg"
            data-cy="download-support-donate"
            onClick={() => {
              onSupportClick?.();
              setIsDonating(true);
            }}
          >
            {DONATE}
          </Button>
        )}
        {!donationUrl && memberUrl && (
          <Link
            to={memberUrl}
            className={buttonVariants({ size: 'lg' })}
            data-cy="download-support-member"
            onClick={onSupportClick}
          >
            Become a member
          </Link>
        )}
        <DialogClose render={<Button variant="ghost" size="lg" />}>No thanks</DialogClose>
      </div>
    </div>
  );
}

export function DownloadSupportDialog({
  open,
  onOpenChange,
  ...contentProps
}: DownloadSupportDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-11/12 overflow-y-auto sm:max-w-xl"
        data-cy="download-support-dialog"
      >
        <DownloadSupportContent {...contentProps} />
      </DialogContent>
    </Dialog>
  );
}
