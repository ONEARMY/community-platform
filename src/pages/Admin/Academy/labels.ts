import type { AcademyPageSummary } from 'oa-shared';

const NEW_PAGE = 'New page';

export const getPageName = ({
  menuTitle,
  title,
}: Pick<AcademyPageSummary, 'menuTitle' | 'title'>) => menuTitle || title || NEW_PAGE;

export const academyLabels = {
  pages: 'Academy pages',
  addPage: 'Add page',
  addSubpage: 'Add subpage',
  addToMenu: 'Add to the menu',
  takeOut: 'Take out of the menu',
  deletePage: 'Delete page',
  restore: 'Restore',
  unpublish: 'Unpublish',
  draft: 'Draft',
};
