import { useContext, useMemo } from 'react';
import { Checkbox, Flex, Heading, Label, Text } from 'theme-ui';
import { Button } from '@/components/ui/button';
import CloseIcon from '@/components/ui/icons/close.svg?react';
import Sliders from '@/components/ui/icons/sliders.svg?react';
import { MapFilterListItem } from '@/components/ui/map-filter-list-item';
import { MemberBadge } from '@/components/ui/member-badge';
import { UserBadge } from '@/components/ui/user-badge';

import { MapContext } from './MapContext';

type MapFilterListProps = {
  onClose: () => void;
};

export const MapFilterList = ({ onClose }: MapFilterListProps) => {
  const mapState = useContext(MapContext);

  if (!mapState) {
    return null;
  }

  const visibleTags = useMemo(
    () =>
      mapState.allTags?.filter(
        (tag) =>
          mapState.activeTagFilters?.includes(tag.id) ||
          mapState.filteredPins?.some((pin) => pin.profile?.tags?.some((t) => t.id === tag.id)),
      ),
    [mapState.allTags, mapState.activeTagFilters, mapState.filteredPins],
  );

  const visibleBadges = useMemo(
    () =>
      mapState.allBadges?.filter(
        (badge) =>
          mapState.activeBadgeFilters?.includes(badge.name) ||
          mapState.filteredPins?.some((pin) =>
            pin.profile?.badges?.some((b) => b.name === badge.name),
          ),
      ),
    [mapState.allBadges, mapState.activeBadgeFilters, mapState.filteredPins],
  );

  const pinCount = mapState?.filteredPins?.length || 0;
  const buttonLabel = `${pinCount} result${pinCount === 1 ? '' : 's'} in current view`;

  return (
    <Flex
      data-cy="MapFilterList"
      sx={{
        flexDirection: 'column',
        maxHeight: '100%',
        overflow: 'auto',
        position: 'relative',
      }}
    >
      <Flex
        sx={{
          alignItems: 'center',
          borderBottom: '1px solid',
          gap: 2,
          justifyContent: 'space-between',
          padding: 2,
        }}
      >
        <Flex sx={{ flexDirection: 'column' }}>
          <Heading as="h3" variant="small">
            Filter what you see
          </Heading>

          <Text variant="quiet">Zoom out on the map to search the whole world</Text>
        </Flex>

        <Button
          variant="ghost"
          size="icon"
          data-cy="MapFilterList-CloseButton"
          aria-label="Close filters"
          onClick={() => onClose()}
        >
          <CloseIcon />
        </Button>
      </Flex>

      <Flex
        sx={{
          flexDirection: 'column',
          flex: 1,
          gap: 2,
          overflow: 'auto',
          padding: 2,
        }}
      >
        {(mapState.allProfileTypes?.length || 0) > 0 && (
          <MapFilterListWrapper title="Profiles">
            {mapState.allProfileTypes?.map((profileType, index) => (
              <MapFilterListItem
                active={mapState.activeProfileTypeFilters?.includes(profileType.name) || false}
                key={index}
                onClick={() => mapState.toggleActiveProfileTypeFilter?.(profileType.name)}
                filterType="profile"
              >
                <MemberBadge profileType={profileType} />
                <Text variant="quiet" sx={{ fontSize: 1 }}>
                  {profileType.displayName}
                </Text>
              </MapFilterListItem>
            ))}
          </MapFilterListWrapper>
        )}
        {mapState.allTags && mapState.allTags.length > 0 && (
          <MapFilterListWrapper title="Space activities">
            {visibleTags && visibleTags.length > 0 ? (
              visibleTags.map((tag) => (
                <MapFilterListItem
                  active={mapState.activeTagFilters?.includes(tag.id) || false}
                  key={tag.id}
                  onClick={() => mapState.toggleActiveTagFilter?.(tag.id)}
                  className="w-auto max-w-none sm:max-w-none"
                  filterType="tag"
                >
                  <Text variant="quiet" sx={{ fontSize: 1 }}>
                    {tag.name}
                  </Text>
                </MapFilterListItem>
              ))
            ) : (
              <Text variant="quiet" sx={{ fontSize: 1 }}>
                No space activities to show
              </Text>
            )}
          </MapFilterListWrapper>
        )}

        {(mapState.allBadges?.length || 0) > 0 && (
          <MapFilterListWrapper title="Badges">
            {visibleBadges && visibleBadges.length > 0 ? (
              visibleBadges.map((badge) => (
                <Label key={badge.id} sx={{ alignItems: 'center', gap: 0 }}>
                  <Checkbox
                    onClick={() => mapState.toggleActiveBadgeFilter?.(badge.name)}
                    defaultChecked={mapState.activeBadgeFilters?.includes(badge.name)}
                  />
                  {badge.displayName}
                  <UserBadge badge={badge} />
                </Label>
              ))
            ) : (
              <Text variant="quiet" sx={{ fontSize: 1 }}>
                No badges to show
              </Text>
            )}
          </MapFilterListWrapper>
        )}

        {(mapState?.allProfileSettings?.length || 0) > 0 && (
          <MapFilterListWrapper title="Profile specifications">
            {mapState?.allProfileSettings?.map((setting) => {
              return (
                <Label key={setting} sx={{ alignItems: 'center', gap: 0 }}>
                  <Checkbox
                    onClick={() => mapState.toggleActiveProfileSettingFilter?.(setting)}
                    defaultChecked={mapState.activeBadgeFilters?.includes(setting)}
                  />
                  {/* There is only 1 for now, so it's hardcoded. */}
                  Open to visitors
                </Label>
              );
            })}
          </MapFilterListWrapper>
        )}
      </Flex>

      <Flex sx={{ borderTop: '1px solid', padding: 2 }}>
        <Button
          data-cy="MapFilterList-ShowResultsButton"
          onClick={() => onClose()}
          size="lg"
          className="self-start"
        >
          <Sliders data-icon="inline-start" aria-hidden="true" />
          {buttonLabel}
        </Button>
      </Flex>
    </Flex>
  );
};

const MapFilterListWrapper = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <Flex sx={{ gap: 1, flexDirection: 'column' }}>
      <Text>{title}</Text>
      <Flex
        as="ul"
        data-cy="MapFilterList"
        sx={{
          listStyle: 'none',
          flexWrap: 'wrap',
          gap: 2,
          flexDirection: 'row',
          padding: 0,
        }}
      >
        {children}
      </Flex>
    </Flex>
  );
};
