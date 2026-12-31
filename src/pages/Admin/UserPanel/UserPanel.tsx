import type { AdminProfileDetails } from 'oa-shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { EditProfilePanel } from 'src/pages/Admin/Profiles/EditProfilePanel';
import { NotificationsTab } from 'src/pages/Admin/Profiles/NotificationsTab';
import { adminProfileService } from 'src/services/adminProfileService';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ActivityTab } from './ActivityTab';
import { UserOverview } from './UserOverview';

interface IProps {
  profileId: number;
  startInEdit: boolean;
  onChanged: () => void;
  onRemoved: () => void;
}

export function UserPanel({ profileId, startInEdit, onChanged, onRemoved }: IProps) {
  const [details, setDetails] = useState<AdminProfileDetails | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isEditing, setIsEditing] = useState(startInEdit);
  const latestRequest = useRef(0);

  const load = useCallback(() => {
    const request = ++latestRequest.current;

    return adminProfileService
      .get(profileId)
      .then((result) => {
        if (request === latestRequest.current) {
          setDetails(result);
          setHasError(false);
        }
      })
      .catch(() => request === latestRequest.current && setHasError(true));
  }, [profileId]);

  useEffect(() => {
    load();
  }, [load]);

  if (hasError || !details) {
    return (
      <>
        <SheetHeader>
          <SheetTitle className="sr-only">Person</SheetTitle>
        </SheetHeader>
        {hasError ? (
          <p role="alert" className="p-4">
            We couldn't load this profile. Close this and try again.
          </p>
        ) : (
          <Spinner />
        )}
      </>
    );
  }

  const { profile } = details;
  const name = profile.displayName || profile.username || 'No name yet';

  const refresh = async () => {
    onChanged();
    await load();
    setIsEditing(false);
  };

  return (
    <>
      <SheetHeader className="-mb-4">
        <div className="flex items-center gap-3 pr-8">
          <Avatar>
            <AvatarImage src={profile.photo?.publicUrl} alt="" />
            <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <SheetTitle className="wrap-anywhere">{name}</SheetTitle>
            {profile.username && (
              <p className="text-sm text-muted-foreground wrap-anywhere">@{profile.username}</p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {profile.type && <Badge>{profile.type.displayName}</Badge>}
          {profile.roles?.map((role) => (
            <Badge key={role} variant="outline">
              {role}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!isEditing && (
            <Button size="sm" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
          )}
          <Link to={`/u/${profile.username || profile.id}`} className="underline">
            See live profile
          </Link>
          <Link to={`/admin/audit-log?profile=${profile.id}`} className="underline">
            Audit log
          </Link>
        </div>
      </SheetHeader>

      {isEditing ? (
        <EditProfilePanel
          details={details}
          name={name}
          onClose={() => setIsEditing(false)}
          onChanged={refresh}
          onBanned={onRemoved}
        />
      ) : (
        <Tabs defaultValue="overview" className="min-h-0 flex-1">
          <TabsList variant="line" className="mx-3 mb-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>
          <div className="flex min-h-0 flex-1 flex-col border-t">
            <TabsContent value="overview" className="overflow-y-auto">
              <div className="p-4">
                <UserOverview details={details} />
              </div>
            </TabsContent>
            <TabsContent value="activity" className="overflow-y-auto">
              <div className="p-4">
                <ActivityTab profileId={profile.id} />
              </div>
            </TabsContent>
            <TabsContent value="notifications" className="overflow-y-auto">
              <div className="p-4">
                <NotificationsTab profileId={profile.id} />
              </div>
            </TabsContent>
          </div>
        </Tabs>
      )}
    </>
  );
}
