import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ProfileListItem } from 'oa-shared';
import { ContentStatistics, type IStatistic } from './content-statistics';
import Comment from './icons/comment.svg?react';
import Eye from './icons/eye.svg?react';
import Remake from './icons/remake.svg?react';
import Star from './icons/star.svg?react';
import Thunderbolt from './icons/thunderbolt.svg?react';
import Update from './icons/update.svg?react';
import { ProfileList } from './profile-list';

const profiles: ProfileListItem[] = [
  { id: 1, username: 'ana', displayName: 'Ana', photo: null, country: 'pt', badges: [], type: null },
  { id: 2, username: 'sam', displayName: 'Sam', photo: null, country: 'gb', badges: [], type: null },
];

const statistics: IStatistic[] = [
  { icon: Eye, label: 'views', stat: 325 },
  {
    icon: Star,
    label: 'useful',
    stat: profiles.length,
    onOpen: async () => profiles,
    modalComponent: (people, onClose) => (
      <ProfileList header="Others that found it useful" profiles={people} onClose={onClose} />
    ),
  },
  { icon: Comment, label: 'comments', stat: 5 },
  { icon: Remake, label: 'remake', stat: 1 },
  { icon: Update, label: 'steps', stat: 4 },
];

const meta = {
  title: 'Platform/ContentStatistics',
  component: ContentStatistics,
  parameters: {
    docs: {
      description: {
        component:
          'Show counts on a project, research article, question or news story. Select an underlined count to see the people behind it. Use alwaysShow to keep the counts visible on small screens.',
      },
    },
  },
  args: { statistics },
} satisfies Meta<typeof ContentStatistics>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};

export const AlwaysShow: Story = {
  globals: { viewport: { value: 'mobile' } },
  args: {
    alwaysShow: true,
    statistics: [
      { icon: Eye, label: 'views', stat: 1250 },
      { icon: Thunderbolt, label: 'following', stat: 23 },
      { icon: Comment, label: 'comments', stat: 4 },
    ],
  },
};

export const ZeroCounts: Story = {
  args: { statistics: statistics.map((item) => ({ ...item, stat: 0 })) },
};

export const SingleCount: Story = {
  args: { statistics: [{ icon: Eye, label: 'view', stat: 1 }] },
};

export const LargeCounts: Story = {
  args: {
    statistics: [
      { icon: Eye, label: 'views', stat: 37843 },
      {
        icon: Star,
        label: 'useful',
        stat: 1250,
        onOpen: async () => profiles,
        modalComponent: (people, onClose) => (
          <ProfileList header="Others that found it useful" profiles={people} onClose={onClose} />
        ),
      },
      { icon: Comment, label: 'comments', stat: 1004 },
    ],
  },
};
