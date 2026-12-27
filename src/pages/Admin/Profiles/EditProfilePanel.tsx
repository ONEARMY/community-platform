import type { AdminProfile, AdminProfileDetails } from 'oa-shared';
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Form } from 'react-final-form';
import { useToast } from 'src/common/Toast';
import { AdminProfileError, adminProfileService } from 'src/services/adminProfileService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { Button } from '@/components/ui/button';
import { SheetFooter } from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AccessTab } from './AccessTab';
import { NotificationsTab } from './NotificationsTab';
import type { ProfileTypeOption } from './ProfilesPage';
import { ProfileTab } from './ProfileTab';
import {
  getInitialValues,
  getProfileChanges,
  type ProfileFormValues,
  validateProfile,
} from './profileForm';
import { RoleChangeConfirm } from './RoleChangeConfirm';
import { SpaceTab } from './SpaceTab';

const FIELDS_WITH_ERRORS = ['displayName', 'username', 'website'];

type TabName = 'profile' | 'space' | 'access' | 'notifications';

interface IProps {
  account: AdminProfile;
  name: string;
  profileTypes: ProfileTypeOption[];
  onClose: () => void;
  onChanged: () => void;
}

interface FormProps extends IProps {
  details: AdminProfileDetails;
}

function EditProfileForm({ account, name, profileTypes, details, onClose, onChanged }: FormProps) {
  const { profile } = details;
  const initialValues = useMemo(() => getInitialValues(details), [details]);
  const [tab, setTab] = useState<TabName>('profile');
  const [nextRoles, setNextRoles] = useState<string[] | null>(null);
  const answerRoleChange = useRef<(isConfirmed: boolean) => void>(undefined);
  const { profile: activeProfile } = useProfileStore();
  const toast = useToast();

  const confirmRoleChange = (roles: string[]) =>
    new Promise<boolean>((resolve) => {
      answerRoleChange.current = resolve;
      setNextRoles(roles);
    });

  const handleSave = async (values: ProfileFormValues) => {
    const changes = getProfileChanges(initialValues, values);

    if (Object.keys(changes).length === 0) {
      onClose();
      return;
    }

    if (changes.roles && !(await confirmRoleChange(changes.roles))) {
      return;
    }

    try {
      await adminProfileService.update(profile.id, changes);
      toast.success('Profile saved');
      onChanged();
    } catch (error) {
      const { message, field } = error as AdminProfileError;

      if (field && FIELDS_WITH_ERRORS.includes(field)) {
        setTab('profile');
        return { [field]: message };
      }

      toast.error(message || "We couldn't save this profile. Try again.");
    }
  };

  return (
    <Form<ProfileFormValues>
      initialValues={initialValues}
      validate={(values) => validateProfile(initialValues, values)}
      onSubmit={handleSave}
    >
      {({ handleSubmit, hasValidationErrors, submitting }) => {
        const submit = (event: FormEvent<HTMLFormElement>) => {
          if (hasValidationErrors) {
            setTab('profile');
          }
          handleSubmit(event);
        };

        return (
          <>
            <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
              <Tabs
                value={tab}
                onValueChange={(value) => setTab(value as TabName)}
                className="min-h-0 flex-1"
              >
                <TabsList variant="line" className="mx-3 mb-2">
                  <TabsTrigger value="profile">Profile</TabsTrigger>
                  {profile.type?.isSpace && <TabsTrigger value="space">Space</TabsTrigger>}
                  <TabsTrigger value="access">Access</TabsTrigger>
                  <TabsTrigger value="notifications">Notifications</TabsTrigger>
                </TabsList>
                <div className="flex min-h-0 flex-1 flex-col border-y">
                  <TabsContent value="profile" keepMounted className="overflow-y-auto">
                    <div className="p-4">
                      <ProfileTab account={account} details={details} profileTypes={profileTypes} />
                    </div>
                  </TabsContent>
                  {profile.type?.isSpace && (
                    <TabsContent value="space" keepMounted className="overflow-y-auto">
                      <div className="p-4">
                        <SpaceTab profile={profile} />
                      </div>
                    </TabsContent>
                  )}
                  <TabsContent value="access" keepMounted className="overflow-y-auto">
                    <div className="p-4">
                      <AccessTab profile={profile} onBanned={onChanged} />
                    </div>
                  </TabsContent>
                  <TabsContent value="notifications" className="overflow-y-auto">
                    <div className="p-4">
                      <NotificationsTab profileId={profile.id} />
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
              {tab !== 'notifications' && (
                <SheetFooter className="flex-row justify-end">
                  <Button variant="outline" size="lg" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button type="submit" size="lg" disabled={submitting}>
                    Save
                  </Button>
                </SheetFooter>
              )}
            </form>
            <RoleChangeConfirm
              name={name}
              isOwnProfile={activeProfile?.id === profile.id}
              currentRoles={initialValues.roles}
              nextRoles={nextRoles}
              onAnswer={(isConfirmed) => {
                setNextRoles(null);
                answerRoleChange.current?.(isConfirmed);
              }}
            />
          </>
        );
      }}
    </Form>
  );
}

export function EditProfilePanel(props: IProps) {
  const [details, setDetails] = useState<AdminProfileDetails | null>(null);
  const [hasError, setHasError] = useState(false);
  const { id } = props.account;

  useEffect(() => {
    let isCurrent = true;

    adminProfileService
      .get(id)
      .then((result) => isCurrent && setDetails(result))
      .catch(() => isCurrent && setHasError(true));

    return () => {
      isCurrent = false;
    };
  }, [id]);

  if (hasError) {
    return (
      <p role="alert" className="p-4">
        We couldn't load this profile. Close this and try again.
      </p>
    );
  }

  return details ? <EditProfileForm {...props} details={details} /> : <Spinner />;
}
