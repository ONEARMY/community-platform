import { ImageOffIcon, PencilIcon, PlusIcon, TrashIcon } from 'lucide-react';
import type { ProfileType } from 'oa-shared';
import { useState } from 'react';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { useToast } from '@/common/Toast';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DeleteProfileTypeDialog } from './DeleteProfileTypeDialog';
import { ProfileTypeFormDialog } from './ProfileTypeFormDialog';

interface IProps {
  profileTypes: ProfileType[];
  profiles: Set<number>;
}

function ProfileTypeImage({ imageUrl, name }: { imageUrl: string | null; name: string }) {
  const [failed, setFailed] = useState(false);

  if (!imageUrl || failed) {
    return (
      <div className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <ImageOffIcon className="size-4" />
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={name}
      className="size-10 rounded-md object-contain"
      onError={() => setFailed(true)}
    />
  );
}
export function ProfileTypesPage({ profileTypes, profiles }: IProps) {
  const [editingProfileType, setEditingProfileType] = useState<ProfileType | null | undefined>(
    undefined,
  );
  const [deletingProfileType, setDeletingProfileType] = useState<ProfileType | null>(null);
  const toast = useToast();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Profile Types"
        description="The kinds of profile people can choose, such as a member or a workspace."
      >
        <Button size="sm" onClick={() => setEditingProfileType(null)}>
          <PlusIcon />
          New Profile Type
        </Button>
      </AdminPageHeader>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Image</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Space</TableHead>
            <TableHead>Map Pin Name</TableHead>
            <TableHead className="w-0">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {profileTypes.map((profileType) => (
            <TableRow key={profileType.id}>
              <TableCell>
                <ProfileTypeImage imageUrl={profileType.smallImageUrl} name={profileType.name} />
              </TableCell>
              <TableCell>{profileType.displayName}</TableCell>
              <TableCell className="max-w-xs">{profileType.description}</TableCell>
              <TableCell>{profileType.isSpace ? 'Yes' : 'No'}</TableCell>
              <TableCell>{profileType.mapPinName}</TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Edit ${profileType.name}`}
                    onClick={() => setEditingProfileType(profileType)}
                  >
                    <PencilIcon />
                  </Button>
                  {!profiles.has(profileType.id) ? (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${profileType.name}`}
                      onClick={() => setDeletingProfileType(profileType)}
                    >
                      <TrashIcon />
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Can't delete ${profileType.name}`}
                      onClick={() =>
                        toast.info(`Profile type ${profileType.name} in use. Cannot be deleted`)
                      }
                      style={{ color: 'gray' }}
                    >
                      <TrashIcon />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ProfileTypeFormDialog
        open={editingProfileType !== undefined}
        profileType={editingProfileType ?? null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingProfileType(undefined);
          }
        }}
      />

      <DeleteProfileTypeDialog
        profileType={deletingProfileType}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingProfileType(null);
          }
        }}
      />
    </div>
  );
}
