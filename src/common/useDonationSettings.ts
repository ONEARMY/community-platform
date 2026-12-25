import { useState } from 'react';
import { logger } from 'src/logger';

type DonationSettings = {
  spaceName?: string;
  description?: string;
  imageUrl?: string;
  campaignId?: string;
};

export const useDonationSettings = (profileId?: number) => {
  const [settings, setSettings] = useState<DonationSettings>();

  const loadSettings = async () => {
    if (settings) {
      return true;
    }

    try {
      const response = await fetch(`/api/donation-settings/${profileId || 'default'}`);

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      setSettings(await response.json());
      return true;
    } catch (error) {
      logger.error('Error fetching donation settings:', error);
      return false;
    }
  };

  const donationUrl = settings?.campaignId
    ? `https://donorbox.org/embed/${settings.campaignId}?hide_donation_meter=true`
    : undefined;

  return { settings, donationUrl, loadSettings };
};
