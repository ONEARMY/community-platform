import type { MapPin, PinProfile } from 'oa-shared';
import { Link } from 'react-router';
import defaultProfileImage from '@/assets/images/default_member.svg';
import { Avatar, AvatarImage } from './avatar';
import { Button } from './button';
import { DisplayName } from './display-name';
import Contact from './icons/contact.svg?react';
import { MemberBadge } from './member-badge';
import { ProfileTagsList } from './profile-tags-list';

type CardProfileVariant = 'pin' | 'list';

type CardProfileProps = {
  variant?: CardProfileVariant;
  item: MapPin;
  isLink?: boolean;
};

type CardDetailsProps = Required<CardProfileProps>;

// Leaflet colours every link inside the map blue (`.leaflet-container a`), which beats the
// button's own text colour when it renders as a link, so the colour is forced here.
function SendMessageButton({ item }: { item: MapPin }) {
  const username = item.profile?.username;
  const isContactable = (item.profile?.isContactable ?? true) && username;

  if (!isContactable) {
    return null;
  }

  return (
    <Button
      size="sm"
      className="self-end text-primary-foreground!"
      nativeButton={false}
      render={
        <Link to={`/u/${username}#contact`} target="_blank" data-cy="PinProfileMessageLink" />
      }
    >
      <Contact data-icon="inline-start" />
      Send Message
    </Button>
  );
}

function ProfileAbout({ about }: { about: PinProfile['about'] }) {
  if (!about) {
    return null;
  }

  return <p className="line-clamp-2 font-sans text-sm break-words text-grey">{about}</p>;
}

function CardDetailsMemberProfile({ variant, item, isLink }: CardDetailsProps) {
  const { profile } = item;
  const tagsBlock =
    profile.tags && profile.tags.length > 0 ? (
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
        <ProfileTagsList tags={profile.tags} isSpace={false} />
      </div>
    ) : null;

  return (
    <div
      data-testid="CardDetailsMemberProfile"
      className="flex flex-col content-stretch items-start justify-center gap-2 p-3"
    >
      <div className="flex items-center gap-2">
        <div className="relative size-12 shrink-0">
          <Avatar className="size-12">
            <AvatarImage
              src={profile.photo?.publicUrl || defaultProfileImage}
              alt={profile.displayName}
              loading="lazy"
            />
          </Avatar>
          <span className="absolute right-0 bottom-0 flex">
            <MemberBadge profileType={profile.type || undefined} size="sm" />
          </span>
        </div>
        <div className="flex flex-col">
          <DisplayName
            user={{ ...profile, country: item.country }}
            className="self-start"
            isLink={isLink}
            target="_blank"
          />
          {variant === 'list' && tagsBlock}
        </div>
      </div>
      {variant === 'pin' && (
        <>
          {tagsBlock}
          <ProfileAbout about={profile.about} />
          <SendMessageButton item={item} />
        </>
      )}
    </div>
  );
}

function CardDetailsSpaceProfile({ variant, item, isLink }: CardDetailsProps) {
  const { profile } = item;
  const coverImage = profile.coverImages?.[0]?.publicUrl;
  const photoUrl = profile.photo?.publicUrl;
  const headerImage = coverImage || photoUrl;

  return (
    <div data-testid="CardDetailsSpaceProfile" className="flex w-full flex-col">
      {headerImage && (
        <div className="flex aspect-8/3 overflow-hidden">
          <img
            src={headerImage}
            alt=""
            className="aspect-8/3 w-full self-stretch object-cover"
            loading="lazy"
          />
        </div>
      )}
      <div className="flex flex-col items-start gap-2 p-3">
        <div className="flex w-full min-w-0 items-end gap-2">
          <div className="relative -mt-8 size-16 shrink-0">
            <Avatar ring className="size-16">
              <AvatarImage
                src={photoUrl || defaultProfileImage}
                alt={profile.displayName}
                loading="lazy"
              />
            </Avatar>
            <span className="absolute right-0 bottom-0 m-thin flex">
              <MemberBadge profileType={profile.type || undefined} size="sm" />
            </span>
          </div>
          <DisplayName
            user={{ ...profile, country: item.country }}
            className="self-start"
            isLink={isLink}
            target="_blank"
          />
        </div>
        {profile.tags && profile.tags.length > 0 && (
          <ProfileTagsList tags={profile.tags} isSpace={true} />
        )}
        <ProfileAbout about={profile.about} />
        {variant === 'pin' && <SendMessageButton item={item} />}
      </div>
    </div>
  );
}

function CardProfile({ variant = 'pin', item, isLink = false }: CardProfileProps) {
  const CardDetails = item.profile?.type?.isSpace
    ? CardDetailsSpaceProfile
    : CardDetailsMemberProfile;

  return (
    <div data-slot="card-profile" className="flex content-stretch items-stretch">
      <CardDetails variant={variant} item={item} isLink={isLink} />
    </div>
  );
}

export type { CardProfileVariant };
export { CardProfile };
