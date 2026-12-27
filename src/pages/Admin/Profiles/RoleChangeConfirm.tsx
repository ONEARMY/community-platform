import { UserRole } from 'oa-shared';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { ROLE_OPTIONS } from './roleOptions';

interface IProps {
  name: string;
  isOwnProfile: boolean;
  currentRoles: string[];
  nextRoles: string[] | null;
  onAnswer: (isConfirmed: boolean) => void;
}

export function RoleChangeConfirm({
  name,
  isOwnProfile,
  currentRoles,
  nextRoles,
  onAnswer,
}: IProps) {
  const roles = nextRoles ?? currentRoles;
  const adding = ROLE_OPTIONS.filter(
    ({ value }) => roles.includes(value) && !currentRoles.includes(value),
  );
  const removing = ROLE_OPTIONS.filter(
    ({ value }) => !roles.includes(value) && currentRoles.includes(value),
  );
  const isLosingOwnAccess = isOwnProfile && removing.some(({ value }) => value === UserRole.ADMIN);

  return (
    <ConfirmModal
      isOpen={!!nextRoles}
      message={`Change ${name}'s roles?`}
      confirmButtonText="Change roles"
      handleCancel={() => onAnswer(false)}
      handleConfirm={() => onAnswer(true)}
      width={500}
    >
      <ul className="flex flex-col gap-3 rounded-md bg-muted p-3">
        {adding.map(({ value, label, ability }) => (
          <li key={value}>
            <strong>Adding:</strong> {label}
            <p>They'll be able to {ability}.</p>
          </li>
        ))}
        {removing.map(({ value, label, ability }) => (
          <li key={value}>
            <strong>Removing:</strong> {label}
            <p>They'll no longer be able to {ability}.</p>
          </li>
        ))}
      </ul>
      {isLosingOwnAccess && (
        <p className="font-bold">
          This is your own profile. You'll lose access to this admin area.
        </p>
      )}
      <p>
        It can take up to 10 minutes to apply. We'll note in the audit log that you made this
        change.
      </p>
    </ConfirmModal>
  );
}
