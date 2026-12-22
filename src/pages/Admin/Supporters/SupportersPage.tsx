import type { Supporter } from 'oa-shared';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface IProps {
  supporters: Supporter[];
}

export function SupportersPage({ supporters }: IProps) {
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
              <TableCell>{supporter.display_name}</TableCell>
              <TableCell variant="muted">{supporter.email}</TableCell>
              <TableCell>{supporter.tier_name}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
