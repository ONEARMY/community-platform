import { observer } from 'mobx-react';
import type { Profile } from 'oa-shared';
import { UserRole } from 'oa-shared';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useToast } from 'src/common/Toast';
import { profileService } from 'src/services/profileService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const BUTTON = 'Ban user';

const DELETE_OPTIONS = [
  { value: 'projects', label: 'Projects' },
  { value: 'questions', label: 'Questions' },
  { value: 'research', label: 'Research' },
  { value: 'news', label: 'News' },
  { value: 'profile', label: 'Profile' },
  { value: 'comments', label: 'Comments' },
];

const DEFAULT_DELETE = DELETE_OPTIONS.map(({ value }) => value);

interface BanUserButtonProps {
  profile: Profile;
  onBanned?: () => void;
}

export const BanUserButton = observer(({ profile, onBanned }: BanUserButtonProps) => {
  const { profile: activeUser, isUserAuthorized } = useProfileStore();
  const toast = useToast();
  const navigate = useNavigate();

  const [showBanModal, setShowBanModal] = useState(false);
  const [toDelete, setToDelete] = useState(DEFAULT_DELETE);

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

  const toggleDelete = (value: string, checked: boolean) =>
    setToDelete((current) =>
      checked ? [...current, value] : current.filter((item) => item !== value),
    );

  const handleBanUser = async () => {
    if (!profile?.id) {
      return;
    }

    setShowBanModal(false);

    toast.promise(profileService.ban(profile.id, toDelete), {
      loading: 'Banning user…',
      success: () => {
        if (onBanned) {
          onBanned();
        } else if (toDelete.includes('profile')) {
          navigate('/');
        }
        return {
          message: 'User banned successfully',
          description: toDelete.length
            ? "They can't log in, and the content you picked is deleted."
            : "They can't log in. Their profile and content stay.",
        };
      },
      error: (error) => {
        return `Error: ${error.message || "We couldn't ban this user. Try again."}`;
      },
    });
  };

  const handleClick = () => {
    if (!isDisabled) {
      setToDelete(DEFAULT_DELETE);
      setShowBanModal(true);
    }
  };

  return (
    <>
      <Tooltip disabled={!isDisabled}>
        <TooltipTrigger
          render={<Button type="button" variant="destructive" size="lg" />}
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
        message="Ban this user?"
        confirmButtonText={BUTTON}
        handleCancel={() => setShowBanModal(false)}
        handleConfirm={handleBanUser}
        confirmVariant="destructive"
        checkboxLabel="I understand this can't be undone"
        width={500}
      >
        <p>They'll be locked out of every community, not just this one.</p>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-bold">Also delete their:</legend>
          {DELETE_OPTIONS.map(({ value, label }) => (
            <label key={value} className="flex cursor-pointer items-center gap-2">
              <Checkbox
                checked={toDelete.includes(value)}
                onCheckedChange={(checked) => toggleDelete(value, checked)}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <p>If you delete their profile, other kept content will show no author.</p>
      </ConfirmModal>
    </>
  );
});
