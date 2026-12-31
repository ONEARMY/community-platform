import type { Tables, TablesInsert } from '../shared/database.types';
import { daysAgo, type SeedPerson } from './people';

export type SeedPostState = 'published' | 'draft' | 'deleted';

export type SeedPost = {
  title: string;
  author: string;
  daysAgo: number;
  state?: SeedPostState;
  tags?: string[];
  usefulTo?: string[];
};

export type SeedContext = {
  tenant_id: string;
  now: Date;
  profileId: (username: string) => number;
  categoryId: (name: string) => number;
  tagId: (name: string) => number;
};

export const idFinder = (label: string, entries: [string | null, number][]) => {
  const ids = new Map(entries);
  return (name: string): number => {
    const id = ids.get(name);
    if (id === undefined) {
      throw new Error(`Missing seeded ${label}: ${name}`);
    }
    return id;
  };
};

export const seedCategories = (tenant_id: string): TablesInsert<'categories'>[] => [
  { tenant_id, name: 'Questions', type: 'questions' },
  { tenant_id, name: 'Research', type: 'research' },
  { tenant_id, name: 'Guides', type: 'projects' },
  { tenant_id, name: 'Machines', type: 'projects' },
  { tenant_id, name: 'Moulds', type: 'projects' },
  { tenant_id, name: 'Products', type: 'projects' },
  { tenant_id, name: 'Important Updates', type: 'news' },
];

export const seedTags = (tenant_id: string): TablesInsert<'tags'>[] =>
  ['HDPE', 'Sheet press', 'Shredding', 'Sorting'].map((name) => ({ tenant_id, name }));

export const buildPostDates = (now: Date, post: Pick<SeedPost, 'daysAgo' | 'state'>) => {
  const date = daysAgo(now, post.daysAgo);
  const isDraft = post.state === 'draft';
  return {
    created_at: date,
    modified_at: date,
    published_at: isDraft ? null : date,
    is_draft: isDraft,
    deleted: post.state === 'deleted',
  };
};

export const buildPostInteractions = (
  { tenant_id, now, profileId }: SeedContext,
  content_type: 'questions' | 'projects' | 'research' | 'news',
  posts: SeedPost[],
  rows: Pick<Tables<'projects'>, 'id' | 'title'>[],
) => {
  const contentId = idFinder(
    content_type,
    rows.map(({ id, title }) => [title, id]),
  );
  const useful_votes: TablesInsert<'useful_votes'>[] = [];
  const subscribers: TablesInsert<'subscribers'>[] = [];

  for (const { title, author, daysAgo: postedDaysAgo, usefulTo = [] } of posts) {
    const row = {
      tenant_id,
      content_id: contentId(title),
      content_type,
      created_at: daysAgo(now, postedDaysAgo),
    };
    useful_votes.push(...usefulTo.map((username) => ({ ...row, user_id: profileId(username) })));
    subscribers.push(
      ...[author, ...usefulTo].map((username) => ({ ...row, user_id: profileId(username) })),
    );
  }

  return { useful_votes, subscribers };
};

type SeedMapPin = Pick<
  TablesInsert<'map_pins'>,
  'name' | 'administrative' | 'country' | 'country_code' | 'post_code' | 'lat' | 'lng'
>;

const mapPins: Record<string, SeedMapPin> = {
  jere: {
    name: 'Lisbon',
    administrative: 'Lisbon',
    country: 'Portugal',
    country_code: 'pt',
    post_code: '1100',
    lat: '38.7169',
    lng: '-9.1355',
  },
  galena: {
    name: 'Lisbon',
    administrative: 'Lisbon',
    country: 'Portugal',
    country_code: 'pt',
    post_code: '1100',
    lat: '38.7139',
    lng: '-9.1334',
  },
  alda: {
    name: 'Valencia',
    administrative: 'Valencia',
    country: 'Spain',
    country_code: 'es',
    post_code: '46001',
    lat: '39.4699',
    lng: '-0.3763',
  },
  sampath: {
    name: 'Lyon',
    administrative: 'Auvergne-Rhône-Alpes',
    country: 'France',
    country_code: 'fr',
    post_code: '69001',
    lat: '45.7640',
    lng: '4.8357',
  },
  melisa: {
    name: 'Montevideo',
    administrative: 'Montevideo',
    country: 'Uruguay',
    country_code: 'uy',
    post_code: '11000',
    lat: '-34.9011',
    lng: '-56.1645',
  },
  veniamin: {
    name: 'Berlin',
    administrative: 'Berlin',
    country: 'Germany',
    country_code: 'de',
    post_code: '10115',
    lat: '52.5200',
    lng: '13.4050',
  },
  akrom: {
    name: 'Rotterdam',
    administrative: 'South Holland',
    country: 'Netherlands',
    country_code: 'nl',
    post_code: '3011',
    lat: '51.9244',
    lng: '4.4777',
  },
  ines: {
    name: 'Braga',
    administrative: 'Braga',
    country: 'Portugal',
    country_code: 'pt',
    post_code: '4700',
    lat: '41.5454',
    lng: '-8.4265',
  },
  tomek: {
    name: 'Gdańsk',
    administrative: 'Pomeranian Voivodeship',
    country: 'Poland',
    country_code: 'pl',
    post_code: '80-001',
    lat: '54.3520',
    lng: '18.6466',
  },
  pelletdepot: {
    name: 'Warsaw',
    administrative: 'Masovian Voivodeship',
    country: 'Poland',
    country_code: 'pl',
    post_code: '00-001',
    lat: '52.2297',
    lng: '21.0122',
  },
};

export const buildMapPins = (
  { tenant_id, profileId }: SeedContext,
  people: SeedPerson[],
): TablesInsert<'map_pins'>[] =>
  people.flatMap(({ profile }) => {
    const pin = mapPins[profile.username ?? ''];
    if (!pin || !profile.username) {
      return [];
    }

    return [
      {
        ...pin,
        tenant_id,
        profile_id: profileId(profile.username),
        created_at: profile.created_at,
        moderation: profile.moderation ?? 'accepted',
        moderation_feedback: profile.moderation_feedback,
      },
    ];
  });
