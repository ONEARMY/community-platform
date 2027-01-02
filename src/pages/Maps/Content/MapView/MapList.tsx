import { useContext } from 'react';
import { Box, Flex } from 'theme-ui';
import { Button } from '@/components/ui/button';
import MapGlobe from '@/components/ui/icons/map.svg?react';

import { MapContext } from '../../MapContext';
import { MapWithListHeader } from './MapWithListHeader';

export const MapList = () => {
  const mapState = useContext(MapContext);

  if (!mapState) {
    return null;
  }

  const mobileListDisplay = mapState.isMobile ? 'block' : 'none';

  return (
    <>
      {/* Desktop list view */}
      <Box
        sx={{
          display: ['none', 'none', 'block', 'block'],
          background: 'white',
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        <MapWithListHeader viewport="desktop" />
      </Box>

      {/* Mobile/tablet list view */}
      <Box
        sx={{
          display: [mobileListDisplay, mobileListDisplay, 'none', 'none'],
          background: 'white',
          width: '100%',
          overflow: 'auto',
        }}
      >
        <Flex
          sx={{
            justifyContent: 'center',
            paddingBottom: 2,
            position: 'absolute',
            zIndex: 2,
            width: '100%',
          }}
        >
          <Button
            data-cy="ShowMapButton"
            onClick={() => mapState.setIsMobile?.(false)}
            size="sm"
            className="sticky mt-2"
          >
            <MapGlobe data-icon="inline-start" aria-hidden="true" />
            Show map view
          </Button>
        </Flex>
        <MapWithListHeader viewport="mobile" />
      </Box>
    </>
  );
};
