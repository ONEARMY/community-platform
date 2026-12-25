import type { ContentType } from 'oa-shared';
import { logger } from 'src/logger';
import { usefulService } from 'src/services/usefulService';
import type { IStatistic } from '@/components/ui/content-statistics';
import Star from '@/components/ui/icons/star.svg?react';
import { ProfileList } from '@/components/ui/profile-list';
import { buildStatisticsLabel } from './helpers';

export function createUsefulStatistic(
  contentType: ContentType,
  contentId: number,
  usefulCount: number,
  includeVotersList: boolean = false,
): IStatistic {
  return {
    icon: Star,
    stat: usefulCount,
    label: buildStatisticsLabel({
      stat: usefulCount,
      statUnit: 'useful',
      usePlural: false,
    }),
    ...(includeVotersList && {
      onOpen: async () => {
        try {
          return await usefulService.usefulVoters(contentType, contentId);
        } catch (error) {
          logger.error('Failed to load useful voters:', error);
          return [];
        }
      },
      modalComponent: (profiles, onClose) => (
        <ProfileList header="Others that found it useful" profiles={profiles} onClose={onClose} />
      ),
    }),
  };
}
