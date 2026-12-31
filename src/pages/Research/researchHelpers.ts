import type { ResearchStatus } from 'oa-shared';

export const researchStatusColour = (researchStatus?: ResearchStatus): string => {
  switch (researchStatus) {
    case 'complete':
      return 'betaGreen';
    default:
      return 'softblue';
  }
};
