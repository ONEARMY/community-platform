import { observer } from 'mobx-react';
import { Button } from 'oa-components';
import type { Profile } from 'oa-shared';
import { UserRole } from 'oa-shared';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useToast } from 'src/common/Toast';
import { profileService } from 'src/services/profileService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const BUTTON = 'Ban user';

interface BanUserButtonProps {
  profile: Profile;
}

export const BanUserButton = observer(({ profile }: BanUserButtonProps) => {
  const { profile: activeUser, isUserAuthorized } = useProfileStore();
  const toast = useToast();
  const navigate = useNavigate();

  const [showBanModal, setShowBanModal] = useState(false);

  const isViewingOwnProfile = !!activeUser && activeUser.id === profile.id;
  const hasPermission = isUserAuthorized([UserRole.ADMIN, UserRole.MODERATOR]);

  // Prevent banning users with ADMIN, EDITOR, or MODERATOR roles
  const targetHasProtectedRole =
    profile.roles?.includes(UserRole.ADMIN) ||
    profile.roles?.includes(UserRole.EDITOR) ||
    profile.roles?.includes(UserRole.RESEARCH_CREATOR) ||
    profile.roles?.includes(UserRole.MODERATOR);

  // Don't show button at all if user doesn't have permission
  if (!hasPermission) {
    return null;
  }

  // Determine if button should be disabled and why
  const isDisabled = isViewingOwnProfile || targetHasProtectedRole;
  const tooltipMessage = isViewingOwnProfile
    ? "You can't ban your own profile"
    : targetHasProtectedRole
      ? "You can't ban people with protected roles (Admin, Editor, Moderator, Research Creator)"
      : '';

  const handleBanUser = async () => {
    if (!profile?.id) {
      return;
    }

    setShowBanModal(false);

    toast.promise(profileService.ban(profile.id), {
      loading: 'Banning user…',
      success: () => {
        navigate('/');
        return {
          message: 'User banned successfully',
          description: 'Their profile and all their content have been deleted.',
        };
      },
      error: (error) => {
        return `Error: ${error.message || "We couldn't ban this user. Try again."}`;
      },
    });
  };

  const handleClick = () => {
    if (!isDisabled) {
      setShowBanModal(true);
    }
  };

  return (
    <>
      <Tooltip disabled={!isDisabled}>
        <TooltipTrigger
          render={<Button type="button" variant="destructive" />}
          data-cy="BanUserButton"
          data-testid="BanUserButton"
          aria-disabled={isDisabled}
          onClick={handleClick}
        >
          {BUTTON}
        </TooltipTrigger>
        <TooltipContent>{tooltipMessage}</TooltipContent>
      </Tooltip>

      <ConfirmModal
        isOpen={showBanModal}
        message="Ban this user? This will:"
        confirmButtonText={BUTTON}
        handleCancel={() => setShowBanModal(false)}
        handleConfirm={handleBanUser}
        confirmVariant="destructive"
        checkboxLabel="I understand this can't be undone"
        width={500}
      >
        <ul>
          <li>Stop them logging in again</li>
          <li>Permanently delete their profile</li>
          <li>Soft delete all their content (comments, questions, research and so on)</li>
        </ul>
      </ConfirmModal>
    </>
  );
});
