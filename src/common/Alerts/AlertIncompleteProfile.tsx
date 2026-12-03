import { observer } from 'mobx-react';
import { Link, useLocation } from 'react-router';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Banner } from '@/components/ui/banner';
import { incompleteProfile } from './labels';

export const AlertIncompleteProfile = observer(() => {
  const { isComplete } = useProfileStore();
  const { pathname } = useLocation();
  const isOnSupporterPage = pathname.startsWith('/support');

  if (isComplete !== false || isOnSupporterPage) {
    return null;
  }

  return (
    <Link to="/settings">
      <div data-cy="incompleteProfileBanner" className="flex">
        <Banner>{incompleteProfile}</Banner>
      </div>
    </Link>
  );
});
