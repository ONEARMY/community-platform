import type { JSONContent } from '@tiptap/core';
import type { Tables, TablesInsert } from '../shared/database.types';
import { extractPlainTextFromTiptapJson } from '../src/utils/extractPlainTextFromTiptapJson';
import { getSummaryFromTiptapJson } from '../src/utils/getSummaryFromTiptapJson';
import { convertToSlug } from '../src/utils/slug';
import { buildPostDates, idFinder, type SeedContext, type SeedPost } from './content';

type SeedPoll = { title: string; options: { description: string; votes: string[] }[] };

type SeedNews = SeedPost & {
  content: JSONContent;
  contentReach: 'all' | 'important' | null;
  badges?: string[];
  poll?: SeedPoll;
};

const text = (value: string): JSONContent => ({ type: 'text', text: value });

const paragraph = (value: string): JSONContent => ({ type: 'paragraph', content: [text(value)] });

const heading = (value: string): JSONContent => ({
  type: 'heading',
  attrs: { level: 2 },
  content: [text(value)],
});

const bulletList = (items: string[]): JSONContent => ({
  type: 'bulletList',
  content: items.map((item) => ({ type: 'listItem', content: [paragraph(item)] })),
});

const doc = (...content: JSONContent[]): JSONContent => ({ type: 'doc', content });

export const seedNews: SeedNews[] = [
  {
    title: 'How to get flat sheets, and what to test next',
    author: 'cortney',
    daysAgo: 6,
    tags: ['HDPE', 'Sheet press'],
    contentReach: 'all',
    usefulTo: ['sampath', 'melisa', 'alda', 'veniamin'],
    content: doc(
      paragraph(
        'It started with one question. Sampath built a sheet press in Lyon from a project Alda shared, and his sheets warped. Melisa answered from Montevideo two days later. Seven weeks on, we have an answer that works for everyone.',
      ),
      heading('What they learned'),
      bulletList([
        'Sheets bend when the outside cools before the middle.',
        'Sixty minutes under pressure keeps a sheet flat, but it blocks the press.',
        'Twenty-five minutes in the press and two hours in a cooling rack works just as well.',
      ]),
      heading('Try it yourself'),
      paragraph(
        'You can find the sheet press and the cooling rack in the library. All the measurements are in the research. If you build either one, please add a remake so we can see it.',
      ),
      paragraph('The team has time for one more round of tests. Vote below to help them choose.'),
    ),
    poll: {
      title: 'What should Alda and Melisa test next?',
      options: [
        { description: 'Thicker sheets, 20 mm and up', votes: ['sampath', 'galena'] },
        { description: 'Dark colours, which stay hot for longer', votes: ['melisa'] },
        { description: 'PP instead of HDPE', votes: ['veniamin', 'jere', 'alda'] },
      ],
    },
  },
  {
    title: "Members' visit to the Valencia workshop",
    author: 'jere',
    daysAgo: 25,
    contentReach: 'important',
    badges: ['member'],
    usefulTo: ['melisa', 'sampath'],
    content: doc(
      paragraph(
        'Alda is opening the workshop for members on a Saturday next month. You can press a sheet, see the cooling tests and take your offcuts home.',
      ),
      paragraph(
        'There is space for eight people. Send Alda a message if you want to come, and say if you need help with travel. Your membership pays for the materials.',
      ),
    ),
  },
  {
    title: 'Meet the people behind our collection points',
    author: 'cortney',
    daysAgo: 3,
    state: 'draft',
    contentReach: null,
    content: doc(
      paragraph(
        'Akrom washes caps in Rotterdam before most of us are awake. This is the first of three short stories about the people who collect the plastic we use.',
      ),
      paragraph('Waiting for Galena to check her part before we publish.'),
    ),
  },
  {
    title: 'The library is closed this Sunday morning',
    author: 'jere',
    daysAgo: 90,
    state: 'deleted',
    contentReach: 'all',
    content: doc(
      paragraph(
        'We are moving the library to a new server on Sunday between 8:00 and 10:00. You can still read questions and research during that time.',
      ),
    ),
  },
];

export const buildPolls = (tenant_id: string): TablesInsert<'polls'>[] =>
  seedNews.flatMap(({ poll }) =>
    poll ? [{ tenant_id, title: poll.title, single_choice: true }] : [],
  );

export const buildPollOptions = (
  tenant_id: string,
  polls: Tables<'polls'>[],
): TablesInsert<'poll_options'>[] => {
  const pollId = idFinder(
    'poll',
    polls.map(({ id, title }) => [title, id]),
  );
  return seedNews.flatMap(({ poll }) =>
    (poll?.options ?? []).map(({ description }) => ({
      tenant_id,
      description,
      poll_id: pollId(poll?.title ?? ''),
    })),
  );
};

export const buildPollVotes = (
  { tenant_id, profileId }: SeedContext,
  options: Tables<'poll_options'>[],
): TablesInsert<'poll_votes'>[] => {
  const optionId = idFinder(
    'poll option',
    options.map(({ id, description }) => [description, id]),
  );
  return seedNews.flatMap(({ poll }) =>
    (poll?.options ?? []).flatMap(({ description, votes }) =>
      votes.map((username) => ({
        tenant_id,
        poll_option_id: optionId(description),
        profile_id: profileId(username),
      })),
    ),
  );
};

export const buildNews = (
  context: SeedContext,
  polls: Tables<'polls'>[],
): TablesInsert<'news'>[] => {
  const pollId = idFinder(
    'poll',
    polls.map(({ id, title }) => [title, id]),
  );
  return seedNews.map((news) => {
    const plainText = extractPlainTextFromTiptapJson(news.content);
    return {
      ...buildPostDates(context.now, news),
      tenant_id: context.tenant_id,
      created_by: context.profileId(news.author),
      category: context.categoryId('Important Updates'),
      tags: (news.tags ?? []).map(context.tagId),
      title: news.title,
      slug: convertToSlug(news.title),
      previous_slugs: [],
      body: plainText,
      content: news.content,
      content_search_text: plainText,
      content_reach: news.contentReach,
      summary: getSummaryFromTiptapJson(news.content),
      moderation: 'accepted',
      poll: news.poll ? pollId(news.poll.title) : null,
      comment_count: 0,
      total_views: 0,
    };
  });
};

export const buildNewsBadges = (
  tenant_id: string,
  news: Tables<'news'>[],
  badges: Tables<'profile_badges'>[],
): TablesInsert<'news_badges_relations'>[] => {
  const newsId = idFinder(
    'news',
    news.map(({ id, title }) => [title, id]),
  );
  const badgeId = idFinder(
    'badge',
    badges.map(({ id, name }) => [name, id]),
  );
  return seedNews.flatMap(({ title, badges: badgeNames = [] }) =>
    badgeNames.map((name) => ({
      tenant_id,
      news_id: newsId(title),
      profile_badge_id: badgeId(name),
    })),
  );
};
