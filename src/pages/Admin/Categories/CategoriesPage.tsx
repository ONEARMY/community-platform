import { PencilIcon, PlusIcon, TrashIcon } from 'lucide-react';
import type { Category, ContentType } from 'oa-shared';
import { useState } from 'react';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { Thumbnail } from 'src/pages/Admin/Thumbnail';
import type { AdminCategory } from 'src/utils/categories';
import { getCategoryDeleteError } from 'src/utils/categories';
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
import { CategoryFormDialog } from './CategoryFormDialog';
import { DeleteCategoryDialog } from './DeleteCategoryDialog';

const CATEGORY_TYPE_LABELS: Record<ContentType, string> = {
  questions: 'Questions',
  projects: 'Projects',
  research: 'Research',
  news: 'News',
};

interface IProps {
  categories: AdminCategory[];
}

export function CategoriesPage({ categories }: IProps) {
  const [editingCategory, setEditingCategory] = useState<Category | null | undefined>(undefined);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const toast = useToast();

  return (
    <div className="flex flex-col gap-4">
      <AdminPageHeader
        title="Categories"
        description="What members can sort projects, research, questions and news by."
      >
        <Button size="sm" onClick={() => setEditingCategory(null)}>
          <PlusIcon />
          New category
        </Button>
      </AdminPageHeader>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-0">Image</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="w-0">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map(({ category }) => {
            const deleteError = getCategoryDeleteError(category.id, categories);

            return (
              <TableRow key={category.id}>
                <TableCell>
                  <Thumbnail imageUrl={category.imageUrl} alt={category.name} />
                </TableCell>
                <TableCell>{category.name}</TableCell>
                <TableCell>{CATEGORY_TYPE_LABELS[category.type]}</TableCell>
                <TableCell
                  variant="muted"
                  truncate
                  className="max-w-xs"
                  title={category.description ?? undefined}
                >
                  {category.description}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${category.name}`}
                      onClick={() => setEditingCategory(category)}
                    >
                      <PencilIcon />
                    </Button>
                    {deleteError ? (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Can't delete ${category.name}`}
                        onClick={() => toast.info(deleteError)}
                        style={{ color: 'gray' }}
                      >
                        <TrashIcon />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${category.name}`}
                        onClick={() => setDeletingCategory(category)}
                      >
                        <TrashIcon />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <CategoryFormDialog
        open={editingCategory !== undefined}
        category={editingCategory ?? null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingCategory(undefined);
          }
        }}
      />

      <DeleteCategoryDialog
        category={deletingCategory}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingCategory(null);
          }
        }}
      />
    </div>
  );
}
