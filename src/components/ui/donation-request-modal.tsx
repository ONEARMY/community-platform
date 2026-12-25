import { Dialog, DialogContent, DialogDescription, DialogTitle } from './dialog';

export function DonationWidget({ src }: { src: string }) {
  return (
    <>
      <script
        src="https://donorbox.org/widget.js"
        type="module"
        data-paypalexpress="false"
        async
      ></script>
      <iframe
        src={src}
        title="Donation form"
        name="donorbox"
        allow="payment"
        loading="lazy"
        data-testid="donationRequestIframe"
        className="mx-auto h-120 w-full max-w-85"
      ></iframe>
    </>
  );
}

export interface DonationRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  iframeSrc: string;
  spaceName?: string;
  description?: string;
  imageUrl?: string;
}

export function DonationRequestModal({
  open,
  onOpenChange,
  iframeSrc,
  spaceName,
  description,
  imageUrl,
}: DonationRequestModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        variant="strong"
        className="max-h-11/12 overflow-y-auto sm:max-w-5xl"
        data-cy="DonationRequest"
        data-testid="DonationRequest"
      >
        <div className="flex flex-col md:flex-row">
          <div className="flex flex-1 flex-col">
            {imageUrl && (
              <img
                src={imageUrl}
                alt=""
                loading="lazy"
                data-testid="donationRequestImage"
                className="hidden aspect-video w-full object-cover md:block"
              />
            )}
            <div className="flex flex-col gap-4 p-4 pr-12 md:p-6">
              <DialogTitle size="lg">
                {spaceName ? `Support ${spaceName}` : 'Support our work'}
              </DialogTitle>
              {description && <DialogDescription size="lg">{description}</DialogDescription>}
              <p className="text-base">Thank you for helping to make this possible!</p>
            </div>
          </div>
          <div className="pt-10 md:w-80 md:border-l-2 md:border-outline">
            <DonationWidget src={iframeSrc} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
