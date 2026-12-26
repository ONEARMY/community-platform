import { MOCK_DATA } from '../data';
import { getTenantUser } from './TestUtils';

export const admin = getTenantUser(MOCK_DATA.users.admin);
export const member = MOCK_DATA.users.subscriber;
export const memberResearch = MOCK_DATA.research.filter(
  ({ created_by_username }) => created_by_username === member.username,
);

const accounts = [...Object.values(MOCK_DATA.users), ...Object.values(MOCK_DATA.organisations)];
export const workspaces = accounts.filter(({ profileType }) => profileType === 'workspace');
export const joinedBefore2022 = accounts.filter(
  ({ createdAt }) => createdAt && new Date(createdAt) < new Date('2022-01-01'),
);
export const badgeHolders = [member, MOCK_DATA.users.linked_supporter];
export const notContactable = accounts.filter(({ isContactable }) => isContactable === false);
export const workspace = MOCK_DATA.users.settings_workplace_new;
const firstImpactYear = Math.min(...Object.keys(workspace.impact ?? {}).map(Number));
export const workspaceImpactField = `impact.${firstImpactYear}.plastic`;
export const workspaceFirstPlastic = workspace.impact?.[firstImpactYear]?.find(
  ({ id }) => id === 'plastic',
)?.value;
export const memberSubscription = MOCK_DATA.subscriptions.find(
  ({ username }) => username === member.username,
)!;
export const remaker = MOCK_DATA.users.howto_creator;
export const remakerRemakes = MOCK_DATA.remakes.filter(
  ({ createdBy }) => createdBy === remaker.username,
);
export const today = new Date().toISOString().slice(0, 10);

export const matchText = (count: number) => (count === 1 ? '1 person matches' : `${count} people match`);
export const countIn = (text: unknown) => Number(String(text).match(/\d+/)![0]);

export const csvCell = (csv: string, username: string, column: string) => {
  const [header, ...rows] = csv.replace(/^﻿/, '').split('\r\n');
  const columns = header.split(',');
  const row = rows.find((line) => line.split(',')[columns.indexOf('profiles.username')] === username);
  return row?.split(',')[columns.indexOf(column)];
};
