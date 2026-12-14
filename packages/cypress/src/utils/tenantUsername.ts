export const tenantUsername = (username: string, tenantId: string) =>
  `${username}_${tenantId.toLowerCase()}`;
