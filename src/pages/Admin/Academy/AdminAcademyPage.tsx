import type {
  AcademyMenu,
  AcademyMenuItem,
  AcademyMenuPosition,
  AcademyPageSummary,
} from 'oa-shared';
import { startTransition, useRef, useState } from 'react';
import { useNavigate, useRevalidator } from 'react-router';
import { useToast } from 'src/common/Toast/useToast';
import { AdminPageHeader } from 'src/pages/Admin/AdminPageHeader';
import { academyService } from 'src/services/academyService';
import type { AcademyPage } from 'src/services/academyService.server';
import { findPageIndex, getAncestorIds } from 'src/utils/academyMenuTree';
import { Button } from '@/components/ui/button';
import { AcademyMenuPanel } from './AcademyMenuPanel';
import { AcademyPageEditor } from './AcademyPageEditor';
import { DeleteAcademyPageDialog } from './DeleteAcademyPageDialog';
import { DeletedAcademyPages } from './DeletedAcademyPages';
import { academyLabels, getPageName } from './labels';
import { getNewPagePosition, getSubpageIds } from './menuMoves';

interface IProps {
  menu: AcademyMenu;
  pages: AcademyPageSummary[];
  deletedPages: AcademyPageSummary[];
  page: AcademyPage | null;
}

const UNDO_DURATION = 10000;

const getPagePath = (id: number) => `/admin/academy?page=${id}`;

export function AdminAcademyPage({ menu, pages, deletedPages, page }: IProps) {
  const [unsavedItems, setUnsavedItems] = useState<AcademyMenuItem[] | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<AcademyPageSummary | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const undoToastId = useRef<string | number | undefined>(undefined);
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const toast = useToast();

  const items = unsavedItems ?? menu.items;
  const isBusy = unsavedItems !== null || isAdding || isRestoring || deletingId !== null;
  const selectedId = page?.id ?? null;

  const getPagesById = (ids: number[]) =>
    ids.flatMap((id) => pages.find((candidate) => candidate.id === id) ?? []);

  const dismissUndo = () => {
    if (undoToastId.current !== undefined) {
      toast.dismiss(undoToastId.current);
      undoToastId.current = undefined;
    }
  };

  const showError = (error: unknown) =>
    toast.error((error as Error).message || 'Something went wrong');

  const saveMenu = async (nextItems: AcademyMenuItem[], modifiedAt: string) => {
    dismissUndo();
    setUnsavedItems(nextItems);

    try {
      return await academyService.saveMenu(nextItems, modifiedAt);
    } catch (error) {
      showError(error);
      return null;
    } finally {
      await revalidator.revalidate();
      startTransition(() => setUnsavedItems(null));
    }
  };

  const changeMenu = async (nextItems: AcademyMenuItem[], message: string) => {
    const previousItems = items;
    const saved = await saveMenu(nextItems, menu.modifiedAt);

    if (saved) {
      undoToastId.current = toast.success(message, {
        duration: UNDO_DURATION,
        actionButton: {
          label: 'Undo',
          callback: async () => {
            if (await saveMenu(previousItems, saved.modifiedAt)) {
              toast.success('Undone');
            }
          },
        },
      });
    }
  };

  const addPage = async (position: AcademyMenuPosition | null) => {
    dismissUndo();
    setIsAdding(true);

    try {
      const { id } = await academyService.addDraft(position, menu.modifiedAt);
      await revalidator.revalidate();
      await navigate(getPagePath(id));
      toast.success(position ? 'Draft added' : "Draft added. Add it to the menu when it's ready.");
    } catch (error) {
      showError(error);
      await revalidator.revalidate();
    } finally {
      setIsAdding(false);
    }
  };

  const deletePage = async () => {
    if (!pageToDelete) {
      return;
    }

    const { id } = pageToDelete;
    const index = findPageIndex(items, id);
    const neighbour = items[index - 1] ?? items[index + 1];

    dismissUndo();
    setPageToDelete(null);
    setDeletingId(id);

    try {
      await academyService.deletePage(id);
      toast.success(`${getPageName(pageToDelete)} deleted.`);

      if (id === selectedId) {
        await navigate(neighbour ? getPagePath(neighbour.page_id) : '/admin/academy', {
          replace: true,
        });
      } else {
        await revalidator.revalidate();
      }
    } catch (error) {
      showError(error);
      await revalidator.revalidate();
    } finally {
      setDeletingId(null);
    }
  };

  const restorePage = async (deletedPage: AcademyPageSummary) => {
    dismissUndo();
    setIsRestoring(true);

    try {
      await academyService.restorePage(deletedPage.id);
      toast.success(`${getPageName(deletedPage)} restored. It's not in the menu yet.`);
    } catch (error) {
      showError(error);
    } finally {
      await revalidator.revalidate();
      setIsRestoring(false);
    }
  };

  const isInMenu = selectedId !== null && findPageIndex(items, selectedId) !== -1;
  const ancestors = isInMenu ? getPagesById(getAncestorIds(items, selectedId)) : [];
  const draftAncestor = ancestors.find((ancestor) => ancestor.isDraft);
  const trail = isInMenu ? ancestors.map(getPageName) : ['Not in the menu'];

  return (
    <div className="flex flex-1 flex-col">
      <div className="border-b bg-softblue px-4 py-6">
        <AdminPageHeader
          title={academyLabels.pages}
          description="Write the pages of the new Academy and arrange its menu. Only beta testers and admins can see it."
        />
      </div>

      <div className="flex flex-1 flex-col xl:flex-row">
        <div className="flex shrink-0 flex-col gap-4 border-b p-4 xl:w-80 xl:border-r xl:border-b-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Menu</h2>
            <Button
              variant="outline"
              disabled={isBusy}
              onClick={() => addPage(getNewPagePosition(items, selectedId))}
            >
              {academyLabels.addPage}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {page
              ? 'Drag pages to put them in order, up to 4 levels deep.'
              : 'No pages yet. Add the first one!'}
          </p>
          {page && (
            <AcademyMenuPanel
              items={items}
              pages={pages}
              selectedId={selectedId}
              isBusy={isBusy}
              onSelect={(id) => navigate(getPagePath(id))}
              onAdd={addPage}
              onChange={changeMenu}
              onDelete={setPageToDelete}
            />
          )}
          {deletedPages.length > 0 && (
            <DeletedAcademyPages pages={deletedPages} isBusy={isBusy} onRestore={restorePage} />
          )}
        </div>
        {page && (
          <AcademyPageEditor
            key={page.id}
            page={page}
            trail={['Academy', ...trail].join(' › ')}
            isInMenu={isInMenu}
            hiddenBy={draftAncestor && getPageName(draftAncestor)}
            subpageCount={getSubpageIds(items, page.id).length}
            isBeingDeleted={deletingId === page.id}
          />
        )}
      </div>

      <DeleteAcademyPageDialog
        page={pageToDelete}
        subpages={pageToDelete ? getPagesById(getSubpageIds(items, pageToDelete.id)) : []}
        onCancel={() => setPageToDelete(null)}
        onConfirm={deletePage}
      />
    </div>
  );
}
