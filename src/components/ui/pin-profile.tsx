import type { MapPin } from 'oa-shared';
import { CardButton } from './card-button';
import { CardProfile } from './card-profile';

type PinProfileProps = {
  item: MapPin;
};

function PinProfile({ item }: PinProfileProps) {
  return (
    <CardButton variant="static" data-cy="PinProfile" className="w-65">
      <div className="z-2 size-full">
        <CardProfile item={item} isLink />
      </div>
    </CardButton>
  );
}

export { PinProfile };
