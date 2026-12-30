import { Link } from 'react-router';
import { contentLabels } from 'src/pages/common/labels';
import { Button } from '@/components/ui/button';
import { type Edit, LastEdited } from './LastEdited';

interface IProps {
  lastEdit: Edit;
  editLink: string;
}

export function AdminBox({ lastEdit, editLink }: IProps) {
  return (
    <aside
      aria-label="Admin"
      data-cy="admin-box"
      className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-md bg-softblue px-3 py-2"
    >
      <LastEdited {...lastEdit} />
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link to={editLink} data-cy="edit" />}
      >
        {contentLabels.edit}
      </Button>
    </aside>
  );
}
