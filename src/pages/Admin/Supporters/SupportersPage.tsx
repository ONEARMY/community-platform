import type { Supporter } from 'oa-shared';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { MemberName } from 'src/pages/Admin/MemberName';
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

interface IProps {
  supporters: Supporter[];
  page: number;
  totalPages: number;
}

export function SupportersPage({ supporters, page, totalPages }: IProps) {
  const getPageHref = usePageHref();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Supporters"
        description="Everyone with a paid membership, with their email and tier."
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Username</TableHead>
            <TableHead>Display name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Tier</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {supporters.map((supporter) => (
            <TableRow key={supporter.profile_id}>
              <TableCell>{supporter.username}</TableCell>
              <TableCell>
                <MemberName id={supporter.profile_id} name={supporter.display_name} />
              </TableCell>
              <TableCell variant="muted">{supporter.email}</TableCell>
              <TableCell>{supporter.tier_name}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Pagination page={page} totalPages={totalPages} getPageHref={getPageHref} />
    </div>
  );
}
