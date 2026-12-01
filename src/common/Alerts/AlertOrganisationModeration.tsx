import { observer } from 'mobx-react';
import { Link } from 'react-router';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Banner } from '@/components/ui/banner';

export const AlertOrganisationModeration = observer(() => {
  const { profile } = useProfileStore();

  const isPending =
    profile?.moderation === 'awaiting-moderation' || profile?.moderation === 'improvements-needed';

  if (!isPending) {
    return null;
  }

  return (
    <div data-cy="organisation-moderation-banner" className="flex">
      <Banner>
        <span>
          Your organisation application is being reviewed. Until approved, your profile is not
          visible to others.{' '}
          <Link
            data-cy="organisation-moderation-see-details"
            to="/settings/profile"
            className="text-inherit underline"
          >
            See details.
          </Link>
        </span>
      </Banner>
    </div>
  );
});
