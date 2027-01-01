import { UserRole } from 'oa-shared';

export const ROLE_OPTIONS = [
  {
    value: UserRole.ADMIN,
    label: 'Admin',
    ability: 'use this admin area and edit or remove anything',
  },
  {
    value: UserRole.EDITOR,
    label: 'Editor',
    ability: "write news, and edit or delete anyone's questions or remakes",
  },
  {
    value: UserRole.MODERATOR,
    label: 'Moderator',
    ability: "ban members, and edit or delete anyone's questions",
  },
  { value: UserRole.RESEARCH_CREATOR, label: 'Research creator', ability: 'start new research' },
  {
    value: UserRole.BETA_TESTER,
    label: 'Beta tester',
    ability: "see features we're still testing",
  },
];
