import type { Tables, TablesInsert } from '../shared/database.types';
import { idFinder, type SeedContext } from './content';
import { daysAgo } from './people';

type SeedReply = { author: string; daysAgo: number; text: string };

type SeedComment = SeedReply & {
  on: { type: 'projects' | 'news' | 'research_updates'; title: string };
  deleted?: boolean;
  replies?: SeedReply[];
};

const sheetPress = { type: 'projects', title: 'Build a sheet press from a bottle jack' } as const;
const coolingRack = { type: 'projects', title: 'Cooling rack for flat sheets' } as const;
const rackUpdate = {
  type: 'research_updates',
  title: "Moving hot sheets to Melisa's rack",
} as const;
const flatSheets = {
  type: 'news',
  title: 'How to get flat sheets, and what to test next',
} as const;

export const seedComments: SeedComment[] = [
  {
    on: sheetPress,
    author: 'veniamin',
    daysAgo: 83,
    text: 'Nice work. Where do you switch the heating off if something goes wrong? I do not see a stop button in the drawings.',
    replies: [
      {
        author: 'alda',
        daysAgo: 82,
        text: 'It is on the controller box, on the left. You are right that the drawings should show it. I will add it.',
      },
      {
        author: 'veniamin',
        daysAgo: 81,
        text: 'Thanks. Put it where you can reach it with one hand while the other is on the jack.',
      },
    ],
  },
  {
    on: sheetPress,
    author: 'melisa',
    daysAgo: 72,
    text: 'What thickness are your aluminium plates? We can get 8 mm here for a fair price, and 12 mm costs three times as much.',
    replies: [
      {
        author: 'alda',
        daysAgo: 71,
        text: 'Ours are 10 mm. 8 mm will work, but heat more slowly so the plate does not bend over the elements.',
      },
    ],
  },
  {
    on: sheetPress,
    author: 'sampath',
    daysAgo: 66,
    text: 'I have the steel cut. Is a 6 tonne jack enough, or do I really need 10?',
    replies: [
      {
        author: 'alda',
        daysAgo: 65,
        text: 'Six will press a thin sheet. For 10 mm and up you will feel the difference.',
      },
    ],
  },
  {
    on: sheetPress,
    author: 'liana',
    daysAgo: 58,
    text: 'We showed this page at our repair evening. Two people want to build one together.',
  },
  {
    on: sheetPress,
    author: 'akrom',
    daysAgo: 47,
    text: 'How long does it take from cold until both plates are at 180 °C?',
    replies: [
      {
        author: 'sampath',
        daysAgo: 46,
        text: 'About 20 minutes in my garage. It was 12 °C in there.',
      },
      {
        author: 'alda',
        daysAgo: 45,
        text: 'Fifteen for us. A lid of scrap insulation board on top saves a few minutes.',
      },
    ],
  },
  {
    on: sheetPress,
    author: 'galena',
    daysAgo: 29,
    text: 'Our half-size version is finished. The remake above has the sizes we changed.',
    replies: [
      {
        author: 'jere',
        daysAgo: 28,
        text: 'I tried it on Saturday. One person really can run it.',
      },
    ],
  },
  {
    on: sheetPress,
    author: 'cortney',
    daysAgo: 19,
    text: 'I am writing about the warping question for the news. Can I use your photo of the corner that lifted, Sampath?',
    replies: [{ author: 'sampath', daysAgo: 18, text: 'Yes, go ahead. It is not my best sheet.' }],
  },
  {
    on: sheetPress,
    author: 'viktor',
    daysAgo: 9.2,
    text: 'Skip the press and buy ready pellets from my shop. Big discount this week only.',
    deleted: true,
    replies: [
      {
        author: 'galena',
        daysAgo: 9.1,
        text: 'This page is for building the press. Please do not advertise here.',
      },
      { author: 'liana', daysAgo: 9, text: 'Removed. Thank you for pointing it out.' },
    ],
  },
  {
    on: sheetPress,
    author: 'veniamin',
    daysAgo: 6,
    text: 'The stop button is in the new drawings. Thank you for adding it.',
  },
  {
    on: sheetPress,
    author: 'sampath',
    daysAgo: 1.5,
    text: 'First week with the longer cooling: every sheet came out flat.',
    replies: [
      { author: 'alda', daysAgo: 0.05, text: 'That is good news. How many did you press?' },
      { author: 'sampath', daysAgo: 0.03, text: 'Nine so far. The tenth is cooling now.' },
    ],
  },
  {
    on: sheetPress,
    author: 'jere',
    daysAgo: 0.02,
    text: 'The drawings will be on the table at the members visit, printed large.',
  },
  {
    on: coolingRack,
    author: 'sampath',
    daysAgo: 38,
    text: 'Would this fit a 40 x 40 cm sheet, or do I need to change the spacing?',
    replies: [{ author: 'melisa', daysAgo: 37, text: 'It fits. Move the middle bar in by 5 cm.' }],
  },
  {
    on: coolingRack,
    author: 'viktor',
    daysAgo: 8.5,
    text: 'Cheap pellets, message me today.',
    deleted: true,
  },
  {
    on: rackUpdate,
    author: 'veniamin',
    daysAgo: 13,
    text: 'Did you measure the sheet in the middle as well, or only at the edges?',
    replies: [
      {
        author: 'alda',
        daysAgo: 12,
        text: 'Both. The middle was never more than 0.5 mm off.',
      },
    ],
  },
  {
    on: flatSheets,
    author: 'melisa',
    daysAgo: 5,
    text: 'I like that this started with one honest question. I voted for dark colours.',
  },
  {
    on: flatSheets,
    author: 'sampath',
    daysAgo: 4,
    text: 'Thank you both. My garage now has a rack and a stool.',
    replies: [
      { author: 'cortney', daysAgo: 3.5, text: 'Send me a photo of the stool for the next story.' },
    ],
  },
];

type CommentRow = TablesInsert<'comments'>;

const sourceId = (sources: Record<string, Pick<Tables<'projects'>, 'id' | 'title'>[]>) => {
  const finders = Object.fromEntries(
    Object.entries(sources).map(([type, rows]) => [
      type,
      idFinder(
        type,
        rows.map(({ id, title }) => [title, id]),
      ),
    ]),
  );
  return ({ type, title }: SeedComment['on']) => finders[type](title);
};

export const buildComments = (
  { tenant_id, now, profileId }: SeedContext,
  sources: Record<SeedComment['on']['type'], Pick<Tables<'projects'>, 'id' | 'title'>[]>,
): CommentRow[] => {
  const findSource = sourceId(sources);
  return seedComments.map((comment) => ({
    tenant_id,
    source_type: comment.on.type,
    source_id: findSource(comment.on),
    created_by: profileId(comment.author),
    created_at: daysAgo(now, comment.daysAgo),
    comment: comment.text,
    deleted: comment.deleted ?? false,
  }));
};

export const buildReplies = (
  { tenant_id, now, profileId }: SeedContext,
  comments: Tables<'comments'>[],
): CommentRow[] =>
  seedComments.flatMap(({ text, replies = [] }) => {
    const parent = comments.find((candidate) => candidate.comment === text);
    if (!parent) {
      throw new Error(`Missing seeded comment: ${text}`);
    }

    return replies.map((reply) => ({
      tenant_id,
      source_type: parent.source_type,
      source_id: parent.source_id,
      parent_id: parent.id,
      created_by: profileId(reply.author),
      created_at: daysAgo(now, reply.daysAgo),
      comment: reply.text,
    }));
  });

const DAY_MS = 24 * 60 * 60 * 1000;

export const buildCommentActivity = (
  { tenant_id, now }: SeedContext,
  comments: Tables<'comments'>[],
  followers: TablesInsert<'subscribers'>[],
  posts: Record<string, Pick<Tables<'projects'>, 'id' | 'title'>[]>,
) => {
  const following = new Map<string, Set<number>>();
  const key = (type: string, id: number) => `${type}:${id}`;
  const followersOf = (type: string, id: number) => {
    const found = following.get(key(type, id)) ?? new Set<number>();
    following.set(key(type, id), found);
    return found;
  };
  for (const row of followers) {
    followersOf(row.content_type, row.content_id).add(row.user_id);
  }

  const subscribers: TablesInsert<'subscribers'>[] = [];
  const notifications: TablesInsert<'notifications'>[] = [];
  const follow = (content_type: string, content_id: number, user_id: number, at: string) => {
    const set = followersOf(content_type, content_id);
    if (!set.has(user_id)) {
      set.add(user_id);
      subscribers.push({ tenant_id, content_type, content_id, user_id, created_at: at });
    }
  };

  const inOrder = [...comments].sort((a, b) => a.created_at.localeCompare(b.created_at));
  for (const {
    id,
    parent_id,
    source_type,
    source_id,
    created_by,
    created_at,
    deleted,
  } of inOrder) {
    if (!created_by || !source_id) {
      continue;
    }

    const parentId = parent_id ?? null;
    const recipients = parentId
      ? followersOf('comments', parentId)
      : followersOf(source_type, source_id);
    if (!deleted) {
      const title = posts[source_type]?.find((post) => post.id === source_id)?.title ?? '';
      notifications.push(
        ...[...recipients]
          .filter((owner) => owner !== created_by)
          .map((owned_by_id) => ({
            tenant_id,
            owned_by_id,
            triggered_by_id: created_by,
            action_type: parentId ? ('newReply' as const) : ('newComment' as const),
            content_type: 'comments' as const,
            content_id: id,
            title: parentId ? '' : title,
            created_at,
            is_read: now.getTime() - Date.parse(created_at) > 7 * DAY_MS,
          })),
      );
    }

    if (parentId) {
      follow('comments', parentId, created_by, created_at);
    } else {
      follow(source_type, source_id, created_by, created_at);
      follow('comments', id, created_by, created_at);
    }
  }

  return { subscribers, notifications };
};

const seedMessages = [
  [
    'sampath',
    'alda',
    70,
    'Hello Alda, is there a newer version of the press drawings than the one in the library?',
  ],
  [
    'alda',
    'sampath',
    69,
    'Not yet. The one there is what we built. Ask me anything that is unclear.',
  ],
  [
    'jere',
    'alda',
    50,
    'Would you open the workshop to members one Saturday? I can do the sign-ups.',
  ],
  ['alda', 'jere', 49, 'Yes, if we keep it to eight people.'],
  ['melisa', 'alda', 33, 'I can send you the rack sizes in centimetres if that helps.'],
  [
    'melisa',
    'alda',
    24,
    'Is there still a place at the members visit? I will be in Spain that week.',
  ],
  ['alda', 'melisa', 23, 'There is. Bring closed shoes.'],
  ['viktor', 'alda', 9.4, 'I sell HDPE pellets. How many kilos do you want this month?'],
  ['viktor', 'sampath', 9.3, 'Stop sorting caps. My pellets are cheaper than your time.'],
  [
    'liana',
    'viktor',
    8.2,
    'Please stop sending adverts to members. Your messaging has been turned off.',
  ],
  ['cortney', 'galena', 7, 'Can you check the part about Lisbon in my draft before Friday?'],
  ['galena', 'cortney', 6, 'Done. We sort on Saturdays, not Sundays. The rest is right.'],
  [
    'veniamin',
    'sampath',
    4.5,
    'If your press still lifts at one corner, check that element first.',
  ],
  ['sampath', 'veniamin', 0.04, 'It was the sensor, not the element. Fixed now.'],
] as const;

export const buildMessages = ({
  tenant_id,
  now,
  profileId,
}: SeedContext): TablesInsert<'messages'>[] =>
  seedMessages.map(([from, to, days, message]) => ({
    tenant_id,
    sender_id: profileId(from),
    receiver_id: profileId(to),
    created_at: daysAgo(now, days),
    message,
  }));

const inviteCodes = [
  ['alda', 'ALDA7K2M', true],
  ['jere', 'JERE4P9Q', true],
  ['cortney', 'CORT3H8N', true],
  ['melisa', 'MELI6T5W', true],
  ['veniamin', 'VENI2D4R', false],
] as const;

export const buildInviteCodes = ({
  tenant_id,
  now,
  profileId,
}: SeedContext): TablesInsert<'ambassador_codes'>[] =>
  inviteCodes.map(([username, code, active]) => ({
    tenant_id,
    profile_id: profileId(username),
    code,
    active,
    created_at: daysAgo(now, 90),
  }));

const seedShares = [
  ['alda', 84, 'copy_link'],
  ['alda', 83],
  ['melisa', 70, 'share_sheet'],
  ['jere', 56, 'copy_message'],
  ['jere', 55],
  ['jere', 54],
  ['sampath', 45, 'copy_link'],
  ['melisa', 39, 'copy_link'],
  ['melisa', 38],
  ['galena', 29, 'share_sheet'],
  ['alda', 21],
  ['cortney', 6, 'share_sheet'],
  ['cortney', 5.8],
  ['cortney', 5.5],
  ['cortney', 5],
  ['sampath', 4, 'copy_message'],
  ['jere', 2, 'copy_link'],
  ['alda', 0.04, 'share_sheet'],
  ['alda', 0.02],
] as const;

export const buildShares = ({
  tenant_id,
  now,
  profileId,
}: SeedContext): TablesInsert<'share_events'>[] =>
  seedShares.map(([username, days, method]) => ({
    tenant_id,
    profile_id: profileId(username),
    event: method ? 'shared' : 'visit',
    method: method ?? null,
    created_at: daysAgo(now, days),
  }));

const sheetPressDownloads = [
  ['veniamin', 84],
  ['melisa', 73],
  ['sampath', 68],
  ['akrom', 48],
  ['galena', 35],
  ['liana', 12],
  ['cortney', 7],
  ['jere', 0.03],
] as const;

export const sheetPressDownloadCount = sheetPressDownloads.length;

export const buildDownloads = (
  { tenant_id, now, profileId }: SeedContext,
  projects: Pick<Tables<'projects'>, 'id' | 'title'>[],
): TablesInsert<'file_downloads'>[] => {
  const projectId = idFinder(
    'project',
    projects.map(({ id, title }) => [title, id]),
  )(sheetPress.title);
  return sheetPressDownloads.map(([username, days]) => ({
    tenant_id,
    profile_id: profileId(username),
    content_type: 'project',
    content_id: projectId,
    file_id: 'link',
    downloaded_at: daysAgo(now, days),
  }));
};
