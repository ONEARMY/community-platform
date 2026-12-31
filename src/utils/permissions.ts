import { UserRole } from 'oa-shared';

type PermissionUser =
  | {
      id?: number | null;
      username?: string | null;
      roles?: readonly string[] | null;
    }
  | null
  | undefined;

type OwnedContent =
  | {
      created_by?: number | null;
      author?: { id: number } | null;
    }
  | null
  | undefined;

type ResearchContent =
  | (NonNullable<OwnedContent> & {
      collaborators?: readonly (string | { username: string | null })[] | null;
      collaboratorsUsernames?: readonly string[] | null;
    })
  | null
  | undefined;

type CommentContent = {
  created_by?: number | null;
  createdBy?: { id: number } | null;
};

export const questionEditorRoles: UserRole[] = [
  UserRole.ADMIN,
  UserRole.EDITOR,
  UserRole.MODERATOR,
];
export const researchEditorRoles: UserRole[] = [UserRole.ADMIN];
export const newsEditorRoles: UserRole[] = [UserRole.ADMIN, UserRole.EDITOR];
export const newsReaderRoles: UserRole[] = [UserRole.ADMIN, UserRole.EDITOR, UserRole.MODERATOR];
export const projectEditorRoles: UserRole[] = [UserRole.ADMIN];
export const remakeEditorRoles: UserRole[] = [UserRole.ADMIN, UserRole.EDITOR];
export const commentEditorRoles: UserRole[] = [UserRole.ADMIN];
export const banUserRoles: UserRole[] = [UserRole.ADMIN, UserRole.MODERATOR];
export const banProtectedRoles: UserRole[] = [
  UserRole.ADMIN,
  UserRole.EDITOR,
  UserRole.MODERATOR,
  UserRole.RESEARCH_CREATOR,
];

const hasAnyRole = (user: PermissionUser, roles: readonly UserRole[]): boolean =>
  !!user &&
  Array.isArray(user.roles) &&
  user.roles.some((role) => (roles as readonly string[]).includes(role));

const isAuthor = (user: PermissionUser, content: OwnedContent): boolean => {
  if (!user || user.id == null || !content) {
    return false;
  }
  const authorId = content.created_by !== undefined ? content.created_by : content.author?.id;
  return user.id === authorId;
};

const canManage = (
  user: PermissionUser,
  content: OwnedContent,
  roles: readonly UserRole[],
): boolean => !!user && (hasAnyRole(user, roles) || isAuthor(user, content));

export const canEditQuestion = (user: PermissionUser, question: OwnedContent): boolean =>
  canManage(user, question, questionEditorRoles);

export const canDeleteQuestion = (user: PermissionUser, question: OwnedContent): boolean =>
  canManage(user, question, questionEditorRoles);

export const canAcceptQuestionAnswer = (user: PermissionUser, question: OwnedContent): boolean =>
  canManage(user, question, [UserRole.ADMIN]);

export const canCreateResearch = (
  user: PermissionUser,
  createResearchRoles?: readonly string[] | null,
): boolean => {
  if (!user) {
    return false;
  }
  return (
    !createResearchRoles ||
    createResearchRoles.length === 0 ||
    hasAnyRole(user, [UserRole.ADMIN]) ||
    hasAnyRole(user, createResearchRoles as readonly UserRole[])
  );
};

export const canEditResearch = (user: PermissionUser, research: ResearchContent): boolean => {
  if (!user || !research) {
    return false;
  }
  if (canManage(user, research, researchEditorRoles)) {
    return true;
  }
  if (!user.username) {
    return false;
  }
  const collaborators = Array.isArray(research.collaboratorsUsernames)
    ? research.collaboratorsUsernames
    : research.collaborators;
  return (
    Array.isArray(collaborators) &&
    collaborators.some((collaborator) =>
      typeof collaborator === 'string'
        ? collaborator === user.username
        : collaborator?.username === user.username,
    )
  );
};

export const canDeleteResearch = (user: PermissionUser, research: ResearchContent): boolean =>
  canManage(user, research, [UserRole.ADMIN]);

export const canCreateNews = (user: PermissionUser): boolean => hasAnyRole(user, newsEditorRoles);

export const canEditNews = (user: PermissionUser, news: OwnedContent): boolean =>
  canManage(user, news, newsEditorRoles);

export const canDeleteNews = (user: PermissionUser, news: OwnedContent): boolean =>
  canManage(user, news, newsEditorRoles);

export const canReadRestrictedNews = (user: PermissionUser): boolean =>
  hasAnyRole(user, newsReaderRoles);

export const canViewPollDetails = (user: PermissionUser): boolean =>
  hasAnyRole(user, newsEditorRoles);

export const canEditProject = (user: PermissionUser, project: OwnedContent): boolean =>
  canManage(user, project, projectEditorRoles);

export const canDeleteProject = (user: PermissionUser, project: OwnedContent): boolean =>
  canManage(user, project, projectEditorRoles);

export const canPublishProjectWithoutModeration = (user: PermissionUser): boolean =>
  hasAnyRole(user, [UserRole.ADMIN]);

export const canEditRemake = (user: PermissionUser, remake: OwnedContent): boolean =>
  canManage(user, remake, remakeEditorRoles);

export const canDeleteRemake = (user: PermissionUser, remake: OwnedContent): boolean =>
  canManage(user, remake, remakeEditorRoles);

const canManageComment = (user: PermissionUser, comment: CommentContent): boolean =>
  canManage(
    user,
    { created_by: comment.created_by, author: comment.createdBy },
    commentEditorRoles,
  );

export const canEditComment = (user: PermissionUser, comment: CommentContent): boolean =>
  canManageComment(user, comment);

export const canDeleteComment = (user: PermissionUser, comment: CommentContent): boolean =>
  canManageComment(user, comment);

export const canModerateBans = (user: PermissionUser): boolean => hasAnyRole(user, banUserRoles);

export const isProtectedFromBan = (target: PermissionUser): boolean =>
  hasAnyRole(target, banProtectedRoles);

export const canBanUser = (user: PermissionUser, target: PermissionUser): boolean =>
  !!user &&
  !!target &&
  canModerateBans(user) &&
  user.id !== target.id &&
  !isProtectedFromBan(target);
