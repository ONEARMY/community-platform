import { useContext } from 'react';
import { Text } from 'theme-ui';
import { CardButton } from '@/components/ui/card-button';
import { MemberBadge } from '@/components/ui/member-badge';
import { VerticalList } from '@/components/ui/vertical-list.client';

import { MapContext } from '../../MapContext';

export const MemberTypeList = () => {
  const mapState = useContext(MapContext);

  if (!mapState || (mapState.allProfileTypes?.length || 0) < 2) {
    return null;
  }

  return (
    <VerticalList dataCy="MemberTypeVerticalList">
      {mapState.allProfileTypes?.map((profileType, index) => {
        const isSelected = mapState.activeProfileTypeFilters?.includes(profileType.name);

        return (
          <CardButton
            data-cy={`MemberTypeVerticalList-Item${isSelected ? '-active' : ''}`}
            data-testid="MemberTypeVerticalList-Item"
            title={profileType.displayName}
            key={index}
            onClick={() => mapState.toggleActiveProfileTypeFilter?.(profileType.name)}
            variant="profileType"
            isSelected={isSelected}
            isActive={isSelected}
            className="mx-1 w-26 min-w-26"
          >
            <MemberBadge size="md" profileType={profileType} />
            <Text variant="quiet" sx={{ fontSize: 1 }}>
              {profileType.mapPinName}
            </Text>
          </CardButton>
        );
      }) || []}
    </VerticalList>
  );
};
