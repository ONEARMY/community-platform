import type { MapPin } from 'oa-shared';
import { Link } from 'react-router';
import { CardButton } from './card-button';
import { CardProfile } from './card-profile';

type CardListItemProps = {
  item: MapPin;
  isSelectedPin: boolean;
  onPinClick: (pin: MapPin) => void;
  viewport: string;
};

function CardListItem({ item, isSelectedPin, onPinClick, viewport }: CardListItemProps) {
  const testId = `CardListItem${isSelectedPin ? '-selected' : ''}`;

  const card = (
    <CardButton isSelected={isSelectedPin} className="mx-auto max-w-100 min-w-50">
      <CardProfile item={item} variant="list" />
    </CardButton>
  );

  if (viewport === 'mobile') {
    return (
      <Link
        target="_blank"
        to={item.profile?.username ? `/u/${item.profile.username}` : '/settings/profile'}
        data-cy={testId}
        data-testid={testId}
        className="rounded-md py-2"
      >
        {card}
      </Link>
    );
  }

  return (
    <div
      data-slot="card-list-item"
      data-cy={testId}
      data-testid={testId}
      onClick={() => onPinClick(item)}
      className="rounded-md py-2"
    >
      {card}
    </div>
  );
}

export { CardListItem };
