import { useEffect } from 'react';
import { DonationRequestModal } from '@/components/ui/donation-request-modal';
import { useDonationSettings } from './useDonationSettings';

type DonationRequestModalContainerProps = {
  isOpen: boolean;
  onDidDismiss: () => void;
  profileId?: number;
};

export const DonationRequestModalContainer = ({
  isOpen,
  onDidDismiss,
  profileId,
}: DonationRequestModalContainerProps) => {
  const { settings, donationUrl, loadSettings } = useDonationSettings(profileId);

  useEffect(() => {
    const load = async () => {
      if (!(await loadSettings())) {
        onDidDismiss();
      }
    };

    if (isOpen) {
      load();
    }
  }, [isOpen]);

  if (!settings || !donationUrl) {
    return null;
  }

  return (
    <DonationRequestModal
      open={isOpen}
      onOpenChange={(open) => !open && onDidDismiss()}
      iframeSrc={donationUrl}
      spaceName={settings.spaceName}
      description={settings.description}
      imageUrl={settings.imageUrl}
    />
  );
};
