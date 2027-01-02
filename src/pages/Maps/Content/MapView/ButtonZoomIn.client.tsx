import type { ILatLng } from 'oa-shared';
import { useEffect, useState } from 'react';
import { logger } from 'src/logger';
import { Button } from '@/components/ui/button';
import GpsLocation from '@/components/ui/icons/gps-location.svg?react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { GetLocation } from '../../utils/geolocation';

interface IProps {
  setCenter: (value: ILatLng) => void;
  setZoom: (value: number) => void;
}

export const ButtonZoomIn = ({ setCenter, setZoom }: IProps) => {
  const [isDisabled, setIsDisabled] = useState<boolean>(false);

  useEffect(() => {
    navigator.permissions.query({ name: 'geolocation' }).then((result) => {
      if (result.state === 'denied') {
        setIsDisabled(true);
      }
    });
  }, []);

  const promptUserLocation = async () => {
    try {
      const position = await GetLocation();
      setCenter({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      });
    } catch (error) {
      if (error === 'User denied geolocation prompt') {
        setIsDisabled(true);
      }
      logger.error(error);
    }
  };

  const handleClick = () => {
    if (isDisabled) {
      return;
    }
    promptUserLocation();
    setZoom(9);
  };

  const label = isDisabled
    ? 'Location access is blocked in your browser'
    : 'Zoom in to your location';

  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant="outline" size="icon-lg" />}
        data-cy="LocationViewButton"
        aria-label={label}
        aria-disabled={isDisabled}
        onClick={handleClick}
      >
        <GpsLocation aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent side="left">{label}</TooltipContent>
    </Tooltip>
  );
};
