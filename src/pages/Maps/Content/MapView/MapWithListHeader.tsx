import { LatLngBounds } from 'leaflet';
import { Button } from 'oa-components';
import { useContext, useState } from 'react';
import { Flex, Text } from 'theme-ui';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { MapCardList } from '@/components/ui/map-card-list';
import { OsmGeocoding } from '@/components/ui/osm-geocoding';
import { Spinner } from '@/components/ui/spinner';
import { MapContext } from '../../MapContext';
import { MapFilterList } from '../../MapFilterList';
import { MemberTypeList } from '../MemberTypeVerticalList/MemberTypeVerticalList.client';

interface IProps {
  viewport: 'desktop' | 'mobile';
}

export const MapWithListHeader = ({ viewport }: IProps) => {
  const mapState = useContext(MapContext);
  const [showFilters, setShowFilters] = useState<boolean>(false);

  const isMobile = viewport === 'mobile';

  const toggleFilterModal = () => setShowFilters(!showFilters);

  if (!mapState) {
    return null;
  }

  const hasFiltersSelected =
    !!mapState.activeBadgeFilters?.length ||
    !!mapState.activeProfileSettingFilters?.length ||
    !!mapState.activeProfileTypeFilters?.length ||
    !!mapState.activeTagFilters?.length;

  if (mapState.loadingMessage) {
    return (
      <Flex
        sx={{ background: 'background', height: '100%', width: '100%', justifyContent: 'center' }}
      >
        <Spinner className="self-center" label={mapState.loadingMessage} />
      </Flex>
    );
  }

  return (
    <>
      <Dialog open={showFilters} onOpenChange={setShowFilters}>
        <DialogContent
          variant="strong"
          size="lg"
          showCloseButton={false}
          aria-label="Filter what you see"
          className="max-h-11/12 overflow-y-auto"
        >
          {mapState?.allPins && <MapFilterList onClose={toggleFilterModal} />}
        </DialogContent>
      </Dialog>

      <Flex
        sx={{
          flexDirection: 'column',
          backgroundColor: 'background',
          gap: 2,
          paddingY: 2,
          paddingTop: isMobile ? '50px' : 6,
        }}
      >
        <Flex sx={{ paddingX: 4, gap: 2, flexDirection: 'row' }}>
          <OsmGeocoding
            callback={({ boundingbox }) => {
              if (boundingbox) {
                const bounds = new LatLngBounds(
                  [parseFloat(boundingbox[0]), parseFloat(boundingbox[2])],
                  [parseFloat(boundingbox[1]), parseFloat(boundingbox[3])],
                );
                mapState.selectPin(null);
                mapState.fitBounds(bounds);
                mapState.setIsMobile?.(false);
              }
            }}
            acceptLanguage="en"
            placeholder="Search for a place"
          />
          <Button
            data-cy="MapFilterList-OpenButton"
            icon="sliders"
            onClick={toggleFilterModal}
            variant={hasFiltersSelected ? 'primary' : 'outline'}
            sx={{ backgroundColor: '#fff' }}
          >
            <Text sx={{ paddingRight: 2 }}>Filter</Text>
          </Button>
        </Flex>

        <MemberTypeList />
      </Flex>
      {mapState && (
        <MapCardList
          list={mapState.filteredPins || []}
          onPinClick={(pin) => {
            mapState.selectPinWithClusterCheck?.(pin);
          }}
          selectedPin={mapState.selectedPin}
          viewport={viewport}
        />
      )}
    </>
  );
};
