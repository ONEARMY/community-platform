import { describe, expect, it } from 'vitest';

import { ResearchServiceServer } from './researchService.server';

const serviceFor = (data: unknown) => {
  const query: any = {
    select: () => query,
    eq: () => query,
    single: async () => ({ data, error: data ? null : { code: 'PGRST116' } }),
  };
  return new ResearchServiceServer({ from: () => query } as any);
};

const admin = { id: 2, username: 'admin', roles: ['admin'] };
const owner = { id: 1, username: 'owner', roles: [] };
const collaborator = { id: 3, username: 'collaborator', roles: [] };

describe('ResearchServiceServer research permissions', () => {
  it.each([admin, owner, collaborator])(
    'throws when checking permissions for missing research for $username',
    async (profile) => {
      const service = serviceFor(null);

      await expect(service.isAllowedToEditResearch(null as any, profile)).rejects.toThrow(
        'Research not found',
      );
      await expect(service.isAllowedToEditResearchById(999, profile)).rejects.toThrow(
        'Research not found',
      );
      await expect(service.isAllowedToDeleteResearchById(999, profile)).rejects.toThrow(
        'Research not found',
      );
    },
  );

  it('allows collaborators to edit existing research but only its owner or an admin to delete it', async () => {
    const service = serviceFor({
      id: 4,
      created_by: 1,
      author: { id: 1, username: 'owner' },
      collaborators: ['collaborator'],
    });

    await expect(service.isAllowedToEditResearchById(4, collaborator)).resolves.toBe(true);
    await expect(service.isAllowedToDeleteResearchById(4, collaborator)).resolves.toBe(false);
    await expect(service.isAllowedToDeleteResearchById(4, owner)).resolves.toBe(true);
    await expect(service.isAllowedToDeleteResearchById(4, admin)).resolves.toBe(true);
  });
});
