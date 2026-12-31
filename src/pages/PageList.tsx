import { type TenantSettings, UserRole } from 'oa-shared';
import type { FunctionComponent, SVGProps } from 'react';
import { getSupportedModules, MODULE } from 'src/modules';
import NavAcademy from '@/components/ui/icons/nav-academy.svg?react';
import NavLibrary from '@/components/ui/icons/nav-library.svg?react';
import NavMap from '@/components/ui/icons/nav-map.svg?react';
import NavProjects from '@/components/ui/icons/nav-projects.svg?react';
import NavQuestions from '@/components/ui/icons/nav-questions.svg?react';
import NavResearch from '@/components/ui/icons/nav-research.svg?react';
import NavUpdates from '@/components/ui/icons/nav-updates.svg?react';

interface IPageNavigation {
  module: MODULE;
  path: string;
  title: string;
}

const QuestionModule: IPageNavigation = {
  module: MODULE.QUESTIONS,
  path: '/questions',
  title: 'Questions',
};

const ResearchModule: IPageNavigation = {
  module: MODULE.RESEARCH,
  path: '/research',
  title: 'Research',
};

const library: IPageNavigation = {
  module: MODULE.LIBRARY,
  path: '/library',
  title: 'Library',
};
const academy: IPageNavigation = {
  module: MODULE.ACADEMY,
  path: '/academy',
  title: 'Academy',
};

const maps: IPageNavigation = {
  module: MODULE.MAP,
  path: '/map',
  title: 'Map',
};

const news: IPageNavigation = {
  module: MODULE.NEWS,
  path: '/news',
  title: 'News',
};

export const getAvailablePageList = (
  supportedModules: MODULE[],
  hiddenModules?: string,
): IPageNavigation[] => {
  const hidden = hiddenModules ? hiddenModules.split(',').map((s) => s.trim()) : [];
  return COMMUNITY_PAGES.filter(
    (pageItem) => supportedModules.includes(pageItem.module) && !hidden.includes(pageItem.module),
  );
};

export const COMMUNITY_PAGES: IPageNavigation[] = [
  news,
  library,
  maps,
  academy,
  ResearchModule,
  QuestionModule,
];

export const getHomepagePath = ({
  supportedModules,
  hiddenModules,
}: Pick<TenantSettings, 'supportedModules' | 'hiddenModules'>) => {
  const isNewsPublic = getAvailablePageList(
    getSupportedModules(supportedModules),
    hiddenModules,
  ).some((page) => page.module === MODULE.NEWS);

  return isNewsPublic ? news.path : academy.path;
};

export type NavIcon = FunctionComponent<SVGProps<SVGSVGElement>>;

export interface INavLink {
  path: string;
  title: string;
  icon: NavIcon;
  description?: string;
  activePaths?: string[];
  isExact?: boolean;
}

export interface INavLeaf extends INavLink {
  module: MODULE;
  requiredRoles?: UserRole[];
}

export interface INavGroup {
  id: string;
  title: string;
  icon: NavIcon;
  children: INavLeaf[];
}

export type INavEntry = { kind: 'leaf'; leaf: INavLeaf } | { kind: 'group'; group: INavGroup };

export type INavMenuEntry =
  | INavEntry
  | { kind: 'leaf'; leaf: INavLink }
  | { kind: 'divider'; id: string };

export const isUnderPath = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`);

export const isNavEntryActive = (entry: INavMenuEntry, pathname: string) => {
  if (entry.kind === 'divider') {
    return false;
  }
  if (entry.kind === 'leaf' && pathname === entry.leaf.path) {
    return true;
  }
  if (entry.kind === 'leaf' && entry.leaf.isExact) {
    return false;
  }
  const paths =
    entry.kind === 'leaf'
      ? (entry.leaf.activePaths ?? [entry.leaf.path])
      : entry.group.children.map((child) => child.path);

  return paths.some((path) => isUnderPath(pathname, path));
};

export const ACADEMY_BETA_ROLES = [UserRole.BETA_TESTER, UserRole.ADMIN];

const NAVIGATION: INavEntry[] = [
  {
    kind: 'leaf',
    leaf: { module: MODULE.NEWS, path: '/news', title: 'Updates', icon: NavUpdates },
  },
  {
    kind: 'leaf',
    leaf: { module: MODULE.ACADEMY, path: '/academy', title: 'Academy', icon: NavAcademy },
  },
  {
    kind: 'leaf',
    leaf: {
      module: MODULE.ACADEMY,
      path: '/academy-v2',
      title: 'Academy (Beta)',
      icon: NavAcademy,
      requiredRoles: ACADEMY_BETA_ROLES,
    },
  },
  {
    kind: 'group',
    group: {
      id: 'projects',
      title: 'Projects',
      icon: NavProjects,
      children: [
        {
          module: MODULE.LIBRARY,
          path: '/library',
          title: 'Library',
          icon: NavLibrary,
          description: 'Finished community projects',
        },
        {
          module: MODULE.RESEARCH,
          path: '/research',
          title: 'Research',
          icon: NavResearch,
          description: 'Ongoing experiments',
        },
      ],
    },
  },
  {
    kind: 'leaf',
    leaf: { module: MODULE.MAP, path: '/map', title: 'Map', icon: NavMap },
  },
  {
    kind: 'leaf',
    leaf: {
      module: MODULE.QUESTIONS,
      path: '/questions',
      title: 'Questions',
      icon: NavQuestions,
    },
  },
];

export const getNavigation = (
  supportedModules: MODULE[],
  hiddenModules?: string,
  userRoles: string[] = [],
): INavEntry[] => {
  const hidden = hiddenModules ? hiddenModules.split(',').map((s) => s.trim()) : [];
  const isVisible = ({ module, requiredRoles }: INavLeaf) =>
    supportedModules.includes(module) &&
    !hidden.includes(module) &&
    (!requiredRoles || requiredRoles.some((role) => userRoles.includes(role)));

  return NAVIGATION.flatMap((entry): INavEntry[] => {
    if (entry.kind === 'leaf') {
      return isVisible(entry.leaf) ? [entry] : [];
    }
    const children = entry.group.children.filter(isVisible);
    if (children.length === 0) {
      return [];
    }
    if (children.length === 1) {
      return [{ kind: 'leaf', leaf: children[0] }];
    }
    return [{ kind: 'group', group: { ...entry.group, children } }];
  });
};
