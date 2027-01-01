import type { Tables, TablesInsert } from '../shared/database.types';
import { convertToSlug } from '../src/utils/slug';
import { buildPostDates, idFinder, type SeedContext, type SeedPost } from './content';

type SeedResearchUpdate = Pick<SeedPost, 'title' | 'daysAgo' | 'state'> & { description: string };

type SeedResearch = SeedPost & {
  description: string;
  status: NonNullable<TablesInsert<'research'>['status']>;
  collaborators?: string[];
  updates: SeedResearchUpdate[];
};

export const seedResearch: SeedResearch[] = [
  {
    title: 'Keeping HDPE sheets flat as they cool',
    author: 'alda',
    daysAgo: 48,
    tags: ['HDPE', 'Sheet press'],
    description:
      'Sampath built our sheet press and his sheets warped. Melisa explained why, and we saw that some of our own sheets bend too. We want to find the shortest cooling time that still gives a flat sheet. Every test uses 2.5 kg of HDPE caps in a 50 x 50 cm mould.',
    status: 'in-progress',
    collaborators: ['melisa'],
    usefulTo: ['sampath', 'melisa', 'veniamin', 'galena'],
    updates: [
      {
        title: 'How flat are our sheets now?',
        daysAgo: 46,
        description:
          'We laid ten old sheets on a flat table and measured the biggest gap under each one. Four were under 2 mm. The worst was 11 mm. All the bad ones came out of the press early, on days when we were busy.',
      },
      {
        title: 'Three cooling times, with pressure',
        daysAgo: 32,
        description:
          'We kept the pressure on and opened the press after 20, 40 and 60 minutes. The gaps were 9 mm, 4 mm and 1 mm. So 60 minutes works, but then we can only make six sheets a day.',
      },
      {
        title: "Moving hot sheets to Melisa's rack",
        daysAgo: 14,
        description:
          'We opened the press after 25 minutes and clamped the sheet in the cooling rack for two hours. The gap was 1.5 mm on average over eight sheets. The press is free again much sooner, so we now make eleven sheets a day.',
      },
      {
        title: 'Does the colour change anything?',
        daysAgo: 3,
        state: 'draft',
        description:
          'Black sheets seem to stay hot for longer. We have only made two so far, so this is not ready to share.',
      },
    ],
  },
  {
    title: 'Holding a sheet press at a steady heat',
    author: 'alda',
    daysAgo: 130,
    tags: ['Sheet press'],
    description:
      'The corners of our press were much cooler than the middle, so the edges of the sheets stayed rough. Veniamin sent us one of his temperature controllers to try. The question was simple: can we keep the whole plate within 5 °C?',
    status: 'complete',
    collaborators: ['veniamin'],
    usefulTo: ['melisa', 'veniamin', 'jere'],
    updates: [
      {
        title: 'Yes, with one controller per plate',
        daysAgo: 118,
        description:
          'With one controller for both plates, the corners were 14 °C cooler. With one for each plate and the elements moved 3 cm outwards, the difference is 4 °C. The edges are now smooth. We will use this in the drawings when we share our press.',
      },
    ],
  },
  {
    title: 'Removing label glue with cold water',
    author: 'jere',
    daysAgo: 180,
    tags: ['Sorting'],
    description:
      'Warm water removes label glue well, but heating it costs money. We tried to find out if a longer soak in cold water does the same job.',
    status: 'archived',
    collaborators: ['galena'],
    usefulTo: ['galena'],
    updates: [
      {
        title: 'Two days was not enough',
        daysAgo: 165,
        description:
          'After 48 hours in cold water, about half of the labels still left glue behind. The water also started to smell. We are stopping here and going back to warm water. Please carry on from this if you have a better idea.',
      },
    ],
  },
  {
    title: 'What do collection points really receive?',
    author: 'jere',
    daysAgo: 4,
    tags: ['Sorting'],
    description:
      'We know how many kilos come in, but not what is in the bags. Over the next month we will open one bag a week in Lisbon and write down how much is HDPE, how much is PP and how much we cannot use.',
    status: 'in-progress',
    usefulTo: ['liana'],
    updates: [],
  },
  {
    title: 'Mixing a little PP into HDPE sheets',
    author: 'alda',
    daysAgo: 5,
    state: 'draft',
    tags: ['HDPE'],
    description:
      'A few PP caps always get past our sorting. We want to know how many are too many before a sheet gets weak.',
    status: 'in-progress',
    updates: [],
  },
  {
    title: 'Label glue and cold water',
    author: 'jere',
    daysAgo: 181,
    state: 'deleted',
    tags: ['Sorting'],
    description: 'I posted this one by mistake before it was finished. The full version is up now.',
    status: 'in-progress',
    updates: [],
  },
];

export const buildResearch = (context: SeedContext): TablesInsert<'research'>[] =>
  seedResearch.map((research) => ({
    ...buildPostDates(context.now, research),
    tenant_id: context.tenant_id,
    created_by: context.profileId(research.author),
    category: context.categoryId('Research'),
    tags: (research.tags ?? []).map((tag) => String(context.tagId(tag))),
    title: research.title,
    slug: convertToSlug(research.title),
    previous_slugs: [],
    description: research.description,
    status: research.status,
    collaborators: research.collaborators ?? [],
    total_views: 0,
  }));

export const buildResearchUpdates = (
  { tenant_id, now, profileId }: SeedContext,
  research: Tables<'research'>[],
): TablesInsert<'research_updates'>[] => {
  const researchId = idFinder(
    'research',
    research.map(({ id, title }) => [title, id]),
  );
  return seedResearch.flatMap(({ title, author, updates }) =>
    updates.map((update, index) => ({
      ...buildPostDates(now, update),
      tenant_id,
      research_id: researchId(title),
      created_by: profileId(author),
      title: update.title,
      description: update.description,
      order: index,
      file_download_count: 0,
      comment_count: 0,
    })),
  );
};
