import type { Moderation } from 'oa-shared';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { MemberName } from 'src/pages/Admin/MemberName';
import { ModerationBadge } from 'src/pages/Admin/ModerationBadge';
import { shortFormatNumber } from 'src/utils/helpers';
import { Pagination } from '@/components/ui/pagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePageHref } from '@/hooks/use-page-href';

export interface AdminMapPinItem {
  id: number;
  name: string | null;
  country: string;
  countryCode?: string;
  administrative: string | null;
  postCode: string | null;
  moderation: Moderation;
  profileId: number;
  profile?: {
    id: number;
    username: string | null;
    displayName: string;
    profileType?: {
      id: number;
      name: string;
      displayName: string;
      imageUrl?: string | null;
    } | null;
  } | null;
}

export interface MapPinsPageProps {
  mapPins: AdminMapPinItem[];
  page: number;
  totalPages: number;
  totalCount: number;
}

export function MapPinsPage({ mapPins, page, totalPages, totalCount }: MapPinsPageProps) {
  const getPageHref = usePageHref();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Map Pins"
        description="Members' map pins go live straight away. An organisation's map pin appears once the organisation is accepted."
      >
        <span className="text-sm text-muted-foreground">
          Total: {shortFormatNumber(totalCount)}
        </span>
      </AdminPageHeader>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Profile</TableHead>
            <TableHead>Profile Type</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>Administrative Area</TableHead>
            <TableHead>Post Code</TableHead>
            <TableHead>Moderation Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mapPins.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} variant="muted" className="h-24 text-center">
                No map pins found.
              </TableCell>
            </TableRow>
          ) : (
            mapPins.map((pin) => {
              const profileDisplayName =
                pin.profile?.displayName || pin.profile?.username || `Profile #${pin.profileId}`;

              return (
                <TableRow key={pin.id}>
                  <TableCell variant="strong">{pin.name || '-'}</TableCell>
                  <TableCell>
                    <MemberName
                      id={pin.profile ? pin.profileId : null}
                      name={profileDisplayName}
                      className="font-medium"
                    />
                  </TableCell>
                  <TableCell>
                    {pin.profile?.profileType ? (
                      <div className="flex items-center gap-2">
                        {pin.profile.profileType.imageUrl && (
                          <img
                            src={pin.profile.profileType.imageUrl}
                            alt={pin.profile.profileType.displayName}
                            className="size-5 rounded-full object-contain"
                          />
                        )}
                        <span>{pin.profile.profileType.displayName}</span>
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>{pin.country || '-'}</TableCell>
                  <TableCell>{pin.administrative || '-'}</TableCell>
                  <TableCell>{pin.postCode || '-'}</TableCell>
                  <TableCell>
                    <ModerationBadge status={pin.moderation} />
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
    </div>
  );
}
