import { observer } from 'mobx-react';
import { useEffect, useState } from 'react';
import { useClickOutside } from 'src/common/hooks/useClickOutside';
import { ProfileModal } from 'src/pages/common/Header/Menu/ProfileModal/ProfileModal';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Avatar, Box, Flex } from 'theme-ui';
import { MemberBadge } from '@/components/ui/member-badge';
import ProfileButtons from './ProfileButtons';
import './profile.css';

const Profile = observer(() => {
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const { profile } = useProfileStore();
  const modalRef = useClickOutside(() => setShowProfileModal(false));

  useEffect(() => {
    if (!showProfileModal) {
      return;
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowProfileModal(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showProfileModal]);

  if (!profile) {
    return <ProfileButtons />;
  }

  return (
    <Box data-cy="user-menu" ref={modalRef} sx={{ position: 'relative' }}>
      <Flex onClick={() => setShowProfileModal((x) => !x)} sx={{ cursor: 'pointer' }}>
        {profile.photo ? (
          <Avatar
            data-cy="header-avatar"
            loading="lazy"
            src={profile.photo.publicUrl}
            sx={{ objectFit: 'cover', width: '32px', height: '32px' }}
          />
        ) : (
          <MemberBadge profileType={profile.type || undefined} size="sm" />
        )}
      </Flex>
      {showProfileModal && <ProfileModal onClose={() => setShowProfileModal(false)} />}
    </Box>
  );
});

export default Profile;
