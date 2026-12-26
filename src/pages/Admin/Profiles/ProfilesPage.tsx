import type { AdminProfile } from 'oa-shared';
import { type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pagination } from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePageHref } from '@/hooks/use-page-href';

export const ALL = 'all';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

export type ProfileTypeOption = { id: number; displayName: string };

interface IProps {
  profiles: AdminProfile[];
  profileTypes: ProfileTypeOption[];
  roles: string[];
  search: string | null;
  profileType: number | null;
  role: string | null;
  page: number;
  totalPages: number;
  totalCount: number;
}

export function ProfilesPage({
  profiles,
  profileTypes,
  roles,
  search,
  profileType,
  role,
  page,
  totalPages,
  totalCount,
}: IProps) {
  const getPageHref = usePageHref();
  const [, setSearchParams] = useSearchParams();

  const updateFilters = (next: {
    q?: string | null;
    type?: string | null;
    role?: string | null;
  }) => {
    const q = next.q === undefined ? search : next.q;
    const type = next.type === undefined ? profileType : next.type;
    const selectedRole = next.role === undefined ? role : next.role;

    setSearchParams({
      ...(q && { q }),
      ...(type && type !== ALL && { type: String(type) }),
      ...(selectedRole && selectedRole !== ALL && { role: selectedRole }),
    });
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateFilters({ q: String(new FormData(event.currentTarget).get('q') ?? '').trim() });
  };

  const typeOptions = [
    { value: ALL, label: 'All types' },
    ...profileTypes.map((type) => ({ value: String(type.id), label: type.displayName })),
  ];
  const roleOptions = [
    { value: ALL, label: 'All roles' },
    ...roles.map((value) => ({ value, label: value })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Profiles"
        description="Every profile in the community, with its email, last sign in, roles and badges."
      >
        <span className="text-sm text-muted-foreground">Total: {totalCount}</span>
        <form role="search" onSubmit={handleSearch} className="w-full sm:w-auto">
          <Input
            key={search}
            name="q"
            type="search"
            defaultValue={search ?? ''}
            placeholder="Search name, username or email"
            aria-label="Search profiles"
            className="w-full sm:w-64"
          />
        </form>
        <div className="flex items-center gap-2">
          <Label htmlFor="profile-type-filter">Type</Label>
          <Select
            items={typeOptions}
            value={profileType ? String(profileType) : ALL}
            onValueChange={(value) => updateFilters({ type: value as string })}
          >
            <SelectTrigger id="profile-type-filter" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {typeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="profile-role-filter">Role</Label>
          <Select
            items={roleOptions}
            value={role ?? ALL}
            onValueChange={(value) => updateFilters({ role: value as string })}
          >
            <SelectTrigger id="profile-role-filter" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {roleOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </AdminPageHeader>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead sticky>Display name</TableHead>
            <TableHead>Username</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>About</TableHead>
            <TableHead>Roles</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Email confirmed</TableHead>
            <TableHead>Last sign in</TableHead>
            <TableHead>Profile type</TableHead>
            <TableHead>Badges</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {profiles.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} variant="muted" className="h-24 text-center">
                No profiles found.
              </TableCell>
            </TableRow>
          ) : (
            profiles.map((profile) => (
              <TableRow key={profile.id}>
                <TableCell sticky>
                  {profile.username ? (
                    <Link to={`/u/${profile.username}`} className="font-medium hover:underline">
                      {profile.displayName}
                    </Link>
                  ) : (
                    <span className="font-medium">{profile.displayName}</span>
                  )}
                </TableCell>
                <TableCell>{profile.username ? `@${profile.username}` : '-'}</TableCell>
                <TableCell>{profile.country ?? '-'}</TableCell>
                <TableCell truncate className="max-w-48" title={profile.about ?? undefined}>
                  {profile.about ?? '-'}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {profile.roles.map((profileRole) => (
                      <Badge key={profileRole} variant="outline">
                        {profileRole}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>{profile.email ?? '-'}</TableCell>
                <TableCell>{profile.emailConfirmed ? 'Yes' : 'No'}</TableCell>
                <TableCell variant="muted">
                  {profile.lastSignInAt ? DATE_FORMAT.format(profile.lastSignInAt) : 'Never'}
                </TableCell>
                <TableCell>{profile.profileTypeName ?? '-'}</TableCell>
                <TableCell>{profile.badges.join(', ') || '-'}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
    </div>
  );
}
