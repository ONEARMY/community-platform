export const ACADEMY_MENU_MAX_LEVEL = 4;

export interface AcademyMenuItem {
  page_id: number;
  level: number;
}

export interface AcademyMenu {
  items: AcademyMenuItem[];
  modifiedAt: string;
}

export interface AcademyMenuPosition {
  index: number;
  level: number;
}

export interface AcademyPageSummary {
  id: number;
  title: string;
  menuTitle: string | null;
  slug: string;
  isDraft: boolean;
}

export interface AcademyPageEditor {
  username: string | null;
  displayName: string | null;
}

export interface AcademyMenuLink extends AcademyMenuItem {
  name: string;
  slug: string;
}
