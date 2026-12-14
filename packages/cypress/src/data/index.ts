/**
 * Simple re-export of all the seed data
 * Can be imported locally as individual namespaces or combined
 * @example
 * ```
 * import { library } from '../data'
 * ```
 * or
 * ```
 * import { MOCK_DATA } from '../data
 * ```
 *
 **/

import * as allData from './seed';
import { tenantUsername } from '../utils/tenantUsername';

const withTenantUsernames = <T extends Record<string, { username: string }>>(accounts: T): T => {
  if (typeof Cypress === 'undefined') {
    return accounts;
  }

  const tenantId = Cypress.env('TENANT_ID');

  return Object.fromEntries(
    Object.entries(accounts).map(([key, account]) => [
      key,
      { ...account, username: tenantUsername(account.username, tenantId) },
    ]),
  ) as T;
};

export const MOCK_DATA = {
  ...allData,
  users: withTenantUsernames(allData.users),
  organisations: withTenantUsernames(allData.organisations),
};

export const users = MOCK_DATA.users;
