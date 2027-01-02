import type { DivIcon, Map as LeafletMap } from 'leaflet';
import { observer } from 'mobx-react';
import type { ILatLng, MapPin } from 'oa-shared';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Field, Form } from 'react-final-form';
import { Link, useNavigate } from 'react-router';
import { useToast } from 'src/common/Toast';
import { buttons, completeProfileLabels } from 'src/pages/UserSettings/labels';
import { profileService } from 'src/services/profileService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { getLocationData } from 'src/utils/getLocationData';
import { Card, Flex, Heading, Text } from 'theme-ui';
import { Button } from '@/components/ui/button';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { FlagIcon } from '@/components/ui/flag-icon';
import Delete from '@/components/ui/icons/delete.svg?react';
import MapGlobe from '@/components/ui/icons/map.svg?react';
import ProfileIcon from '@/components/ui/icons/profile.svg?react';
import { MapWithPin } from '@/components/ui/map-with-pin.client';
import { createMarkerIcon } from '../Maps/Content/MapView/Sprites';
import { mapPinService } from '../Maps/map.service';

export const SettingsPageMapPin = observer(() => {
  const [mapPin, setMapPin] = useState<MapPin | undefined>();
  const [previewMapPin, setPreviewMapPin] = useState<MapPin | undefined>();
  const [markerIcon, setMarkerIcon] = useState<DivIcon>();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const newMapRef = useRef<LeafletMap>(null);
  const navigate = useNavigate();
  const toast = useToast();

  const { profile, isComplete } = useProfileStore();

  const isMember = !profile?.type?.isSpace;
  const isPinPublic = isMember || profile?.moderation === 'accepted';
  const formId = 'MapSection';

  const initialValues = useMemo<{ location: ILatLng | null }>(() => {
    if (!mapPin) {
      return { location: null };
    }
    return {
      location: {
        lat: mapPin?.lat,
        lng: mapPin?.lng,
      },
    };
  }, [mapPin]);

  useEffect(() => {
    const init = async () => {
      const pin = await mapPinService.getCurrentUserMapPin();

      if (pin) {
        setMapPin(pin);
        setMarkerIcon(createMarkerIcon(pin, true));
      }
    };

    init();
  }, []);

  const onSubmit = async (obj: { location: ILatLng }) => {
    const promise = getLocationData(obj.location).then(profileService.upsertPin);

    toast.promise(promise, {
      loading: 'Saving your map pin…',
      success: (newPin) => {
        setMapPin(newPin);
        setPreviewMapPin(undefined);

        return 'Map pin saved.';
      },
      error: (error) => `Error: ${error.message}`,
    });
  };

  const onSubmitDelete = async () => {
    const promise = profileService.deletePin();
    toast.promise(promise, {
      loading: 'Deleting your map pin…',
      success: () => {
        setMapPin(undefined);
        setShowConfirmModal(false);

        return 'Map pin deleted.';
      },
      error: (error) => `Error: ${error.message}`,
    });
  };

  if (!profile) {
    return null;
  }

  return (
    <Flex
      sx={{
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: 4,
      }}
    >
      <Flex sx={{ flexDirection: 'column', gap: 1 }}>
        <Heading as="h2" id="your-map-pin">
          Your map pin
        </Heading>
        {isMember && (
          <Text variant="quiet" data-cy="descriptionMember" data-testid="descriptionMember">
            Add yourself to the map so people nearby can reach out.
          </Text>
        )}

        {!isPinPublic && (
          <Text variant="quiet" data-cy="notApprovedYet" data-testid="notApprovedYet">
            Your map pin will show once your organisation is approved.
          </Text>
        )}
      </Flex>

      {isComplete ? (
        <Form
          id={formId}
          onSubmit={onSubmit}
          initialValues={initialValues}
          render={({ values, submitting, handleSubmit }) => {
            return (
              <>
                {!mapPin && (
                  <Text
                    variant="paragraph"
                    sx={{ fontStyle: 'italic' }}
                    data-cy="NoLocationDataTextDisplay"
                    data-testid="NoLocationDataTextDisplay"
                  >
                    No map pin yet. Add one so people nearby can find you.
                  </Text>
                )}

                <Field
                  name="location"
                  render={({ input }) => {
                    const { onChange, value } = input;

                    return (
                      <MapWithPin
                        mapRef={newMapRef}
                        position={{ lat: value.lat, lng: value.lng }}
                        updatePosition={async (newPosition: ILatLng) => {
                          onChange(newPosition);
                          const data = await getLocationData(newPosition).catch(() => undefined);
                          if (!data) {
                            setPreviewMapPin(undefined);
                            return;
                          }
                          const previewPin = {
                            ...data,
                            lat: newPosition.lat,
                            lng: newPosition.lng,
                            moderation: 'accepted',
                            profile: profile as any,
                          } as MapPin;
                          setPreviewMapPin(previewPin);
                        }}
                        markerIcon={markerIcon}
                        zoom={2}
                        center={[0, 0]}
                      />
                    );
                  }}
                />

                {(mapPin || previewMapPin) && (
                  <Flex sx={{ flexDirection: 'column', gap: 1 }}>
                    {mapPin && (
                      <Flex
                        sx={{ gap: 1 }}
                        variant="paragraph"
                        data-cy="LocationDataTextDisplay"
                        data-testid="LocationDataTextDisplay"
                      >
                        Your current map pin is here:
                        <Flex sx={{ gap: 1, alignItems: 'center' }}>
                          <FlagIcon countryCode={mapPin.countryCode} />
                          {mapPin.name}
                        </Flex>
                      </Flex>
                    )}

                    {previewMapPin && (
                      <Flex sx={{ gap: 1 }}>
                        <Text variant="paragraph">Your updated map pin:</Text>
                        <Text
                          variant="paragraph"
                          data-cy="LocationDataTextDisplay"
                          data-testid="LocationDataTextDisplay"
                        >
                          <Flex sx={{ gap: 1, alignItems: 'center' }}>
                            <FlagIcon countryCode={previewMapPin.countryCode} />
                            {previewMapPin.name ||
                              previewMapPin.administrative ||
                              previewMapPin.country}
                          </Flex>
                        </Text>
                      </Flex>
                    )}
                  </Flex>
                )}
                <Flex sx={{ flexWrap: 'wrap', gap: 2 }}>
                  <Button
                    type="submit"
                    form={formId}
                    data-cy="save-map-pin"
                    size="lg"
                    onClick={handleSubmit}
                    disabled={!values.location || submitting}
                    className="self-start"
                  >
                    {buttons.editPin}
                  </Button>

                  {mapPin && (
                    <Button
                      type="button"
                      onClick={() => setShowConfirmModal(true)}
                      data-cy="remove-map-pin"
                      variant="destructive"
                      size="lg"
                      className="self-start"
                    >
                      <Delete data-icon="inline-start" aria-hidden="true" />
                      {buttons.removePin}
                    </Button>
                  )}

                  {mapPin?.moderation === 'accepted' && (
                    <Button
                      onClick={() => navigate(`/map#${mapPin.profile!.username}`)}
                      variant="secondary"
                      size="lg"
                      className="self-start"
                    >
                      <MapGlobe data-icon="inline-start" aria-hidden="true" />
                      See your map pin on the map
                    </Button>
                  )}
                </Flex>

                {mapPin && (
                  <ConfirmModal
                    isOpen={showConfirmModal}
                    message="Delete your map pin? A new one may need approval again."
                    confirmButtonText={buttons.removePin}
                    handleCancel={() => setShowConfirmModal(false)}
                    handleConfirm={onSubmitDelete}
                    width={450}
                    confirmVariant="destructive"
                  />
                )}
              </>
            );
          }}
        />
      ) : (
        <Card variant="borderless" bg="#e3edf6" sx={{ borderRadius: '5px' }}>
          <Flex
            sx={{
              flexDirection: 'column',
              gap: '2',
              padding: '20px',
            }}
          >
            <Text
              variant="paragraph"
              data-cy="IncompleteProfileTextDisplay"
              data-testid="IncompleteProfileTextDisplay"
              sx={{ fontSize: 1 }}
            >
              Complete your profile to add yourself to the map.
            </Text>
            <Link
              to="/settings"
              data-testid="complete-profile-button"
              data-cy="complete-profile-button"
            >
              <Button type="button" variant="outline" size="lg" data-cy="mapPinPage">
                <ProfileIcon aria-hidden="true" className="size-5" />
                {completeProfileLabels.heading}
              </Button>
            </Link>
          </Flex>
        </Card>
      )}
    </Flex>
  );
});
