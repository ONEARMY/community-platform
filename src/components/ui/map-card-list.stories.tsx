import { faker } from '@faker-js/faker';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { MapPin } from 'oa-shared';
import { MapCardList } from './map-card-list';

const pin = {
  id: 1,
  lat: 0,
  lng: 0,
  country: 'United Kingdom',
  moderation: 'accepted',
  profile: {
    id: 1,
    username: 'a-space',
    displayName: 'A Space',
    photo: { publicUrl: faker.image.avatar() },
    about: faker.lorem.sentences(2),
    isContactable: true,
    type: {
      id: 3,
      name: 'space',
      displayName: 'Space',
      mapPinName: 'Space',
      imageUrl: faker.image.avatar(),
      smallImageUrl: faker.image.avatar(),
      isSpace: true,
    },
    tags: [{ id: 1, name: 'Sheetpress' }],
  },
} as MapPin;

const list = Array.from({ length: 25 }, (_, index) => ({ ...pin, id: index + 1 }));

const meta: Meta<typeof MapCardList> = {
  title: 'Platform/MapCardList',
  component: MapCardList,
  args: {
    list,
    onPinClick: () => undefined,
    viewport: 'desktop',
  },
};
export default meta;

type Story = StoryObj<typeof MapCardList>;

export const Default: Story = {};

export const WithSelectedPin: Story = {
  args: { selectedPin: list[1] },
};

export const Empty: Story = {
  args: { list: [] },
};
