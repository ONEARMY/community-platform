import { observer } from 'mobx-react';
import { Link, useLocation } from 'react-router';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Banner } from '@/components/ui/banner';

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
        <Banner>Hey there! 👋 Please complete your profile before posting!</Banner>
      </div>
    </Link>
  );
});
