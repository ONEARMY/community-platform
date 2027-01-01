import type { Tables, TablesInsert } from '../shared/database.types';
import type { DifficultyLevel } from '../shared/models/library';
import type { Moderation } from '../shared/models/moderation';
import { convertToSlug } from '../src/utils/slug';
import { buildPostDates, idFinder, type SeedContext, type SeedPost } from './content';
import { daysAgo } from './people';

type SeedRemake = { author: string; daysAgo: number; description: string };

type SeedProject = SeedPost & {
  category: 'Guides' | 'Machines' | 'Moulds' | 'Products';
  description: string;
  difficulty: DifficultyLevel;
  time: string;
  moderation: Moderation | null;
  moderationFeedback?: string;
  fileLink?: string;
  steps: { title: string; description: string }[];
  remakes?: SeedRemake[];
};

export const seedProjects: SeedProject[] = [
  {
    title: 'Build a sheet press from a bottle jack',
    author: 'alda',
    daysAgo: 105,
    category: 'Machines',
    tags: ['HDPE', 'Sheet press'],
    description:
      'This is the press we use every day in Valencia. It makes sheets of 50 x 50 cm from clean HDPE bottle caps. You need to be able to weld, or know someone who can. The jack does the hard work, so one person can run it.',
    difficulty: 'hard',
    time: '1-2 weeks',
    moderation: 'accepted',
    fileLink: 'https://valenciasheetpress.example/sheet-press-drawings.pdf',
    usefulTo: ['sampath', 'melisa', 'galena', 'veniamin'],
    steps: [
      {
        title: 'Weld the frame',
        description:
          'Cut the steel tube to length and weld two matching rectangles. Join them with four uprights. Measure both diagonals before the final weld. If they differ by more than 2 mm, the plates will not close evenly.',
      },
      {
        title: 'Fit the heated plates',
        description:
          'Screw four heating elements to the back of each aluminium plate. Put one temperature sensor in the middle and one near a corner. The corner is always cooler, and you want to know by how much.',
      },
      {
        title: 'Mount the jack',
        description:
          'Centre a 10 tonne bottle jack under the lower plate. Weld a small ring around its foot so it cannot slide. Pump it slowly the first time and check that the plates meet along all four sides.',
      },
      {
        title: 'Press your first sheet',
        description:
          'Spread 2.5 kg of clean, dry flakes in the mould. Heat both plates to 180 °C and wait 25 minutes. Then pump the jack until a little plastic shows at the edge. Leave the pressure on while the sheet cools.',
      },
    ],
    remakes: [
      {
        author: 'sampath',
        daysAgo: 62,
        description:
          'Built from the drawings in my garage in Lyon. I used a 6 tonne jack because I already had one. It heats well, but my sheets bend as they cool. I will ask about that in Questions.',
      },
      {
        author: 'galena',
        daysAgo: 30,
        description:
          'We made a half-size version for weekend sessions in Lisbon. It fits through a normal door, and two people can lift it.',
      },
    ],
  },
  {
    title: 'Sort bottle caps with a group',
    author: 'galena',
    daysAgo: 140,
    category: 'Guides',
    tags: ['HDPE', 'Sorting'],
    description:
      'We sort about 40 kg of caps on a Saturday with people who have never done it before. This is how we set up the tables, what we tell people first, and how we check the result.',
    difficulty: 'easy',
    time: '< 5 hours',
    moderation: 'accepted',
    usefulTo: ['akrom', 'jere', 'liana'],
    steps: [
      {
        title: 'Set up three tables',
        description:
          'Use one table for HDPE, one for PP and one for caps nobody is sure about. Tape an example of each to its table. People copy what they see, so the examples matter more than a long talk.',
      },
      {
        title: 'Sort by the number first',
        description:
          'Look inside the cap for a triangle with a number. 2 is HDPE and 5 is PP. If there is no number, put the cap on the third table. Do not guess, because one wrong handful can spoil a whole sheet.',
      },
      {
        title: 'Check with water and wash',
        description:
          'Take 20 caps from each finished box and look at the numbers again. If two or more are wrong, sort that box again. Then wash the caps in warm water with a little soap and dry them overnight on a net.',
      },
    ],
  },
  {
    title: 'Shredder hopper that keeps hands out',
    author: 'veniamin',
    daysAgo: 160,
    category: 'Machines',
    tags: ['Shredding'],
    description:
      'A deep hopper with a hinged lid and a switch. The motor cannot run while the lid is open. It fits a shredder box with a 20 x 20 cm opening. Ask an electrician to check the wiring before you use it.',
    difficulty: 'very-hard',
    time: '3-4 weeks',
    moderation: 'accepted',
    usefulTo: ['alda', 'jere', 'melisa'],
    steps: [
      {
        title: 'Cut and fold the hopper',
        description:
          'Cut the four sides from 2 mm steel sheet. The hopper is 60 cm deep, so an adult arm cannot reach the blades from the top. Fold the edges outwards to keep them smooth where people pour in the plastic.',
      },
      {
        title: 'Add the lid and switch',
        description:
          'Hang the lid on two hinges at the back. Mount a safety switch where the closed lid presses it. Test it with the power off first. You should hear one clear click just before the lid is fully shut.',
      },
      {
        title: 'Wire the motor circuit',
        description:
          'Connect the switch to the motor contactor, not directly to the motor. Add an emergency stop on the side where the person stands. After a stop, the motor must stay off until someone presses start again.',
      },
      {
        title: 'Test it empty, then with caps',
        description:
          'Run the shredder empty for five minutes and open the lid three times. The blades must stop within two seconds each time. Only then try a small bucket of caps, with one person ready at the emergency stop.',
      },
    ],
  },
  {
    title: 'Cooling rack for flat sheets',
    author: 'melisa',
    daysAgo: 40,
    category: 'Moulds',
    tags: ['HDPE', 'Sheet press'],
    description:
      'A simple rack that holds a hot sheet flat between two boards while it cools. I made it after answering a question from Sampath about warped sheets. You can build it from offcuts in one afternoon.',
    difficulty: 'medium',
    time: '< 1 day',
    moderation: 'accepted',
    usefulTo: ['sampath', 'alda'],
    steps: [
      {
        title: 'Cut two flat boards',
        description:
          'Use 18 mm plywood, 5 cm larger than your sheet on every side. Check each board with a straight edge. If the board is bent, your sheet will copy the bend, so take the time to find a flat one.',
      },
      {
        title: 'Add baking paper and spacers',
        description:
          'Cover the inside of both boards with baking paper so nothing sticks. Put a wooden strip along two edges, as thick as your sheet. The strips stop the clamps from squeezing one side more than the other.',
      },
      {
        title: 'Clamp and wait',
        description:
          'Move the sheet to the rack while it is still about 80 °C. Close the boards with six clamps and tighten them in pairs, from the middle out. Leave it for two hours, even if the outside already feels cold.',
      },
    ],
  },
  {
    title: 'Collection bin that only takes caps',
    author: 'akrom',
    daysAgo: 13,
    category: 'Products',
    tags: ['Sorting'],
    description:
      'Our bin kept filling up with coffee cups. A round hole of 5 cm in the lid fixed most of it. Here is how we changed a normal 60 litre bin.',
    difficulty: 'easy',
    time: '< 1 hour',
    moderation: 'awaiting-moderation',
    steps: [
      {
        title: 'Mark the hole',
        description:
          'Draw a circle of 5 cm in the middle of the lid. Most bottle caps fit through it, and cups and wrappers do not. Keep the hole away from the edge, because the lid is weakest there and may crack.',
      },
      {
        title: 'Cut and smooth it',
        description:
          'Use a hole saw at low speed and hold the lid down on a piece of wood. Smooth the edge with sandpaper until you can run a finger around it. Children use this bin, so check it twice.',
      },
      {
        title: 'Show what goes in',
        description:
          'Glue six clean caps around the hole. People understand it faster than a sign, in any language. We still find a wrapper now and then, but the bags are now almost ready to wash when we empty them.',
      },
    ],
  },
  {
    title: 'Stool from two offcut sheets',
    author: 'sampath',
    daysAgo: 20,
    category: 'Products',
    tags: ['HDPE'],
    description:
      'My first flat sheets became a stool. It uses two pieces of 40 x 40 cm and no glue. It holds my weight, and I use it in the garage every day.',
    difficulty: 'medium',
    time: '< 5 hours',
    moderation: 'improvements-needed',
    moderationFeedback:
      'Lovely stool! Please add the sheet thickness and the size of the slots, so other people can cut the same parts.',
    steps: [
      {
        title: 'Cut the seat and legs',
        description:
          'Cut one sheet into the seat. Cut the other into two legs with a jigsaw and a coarse blade. Go slowly, because the plastic melts and closes the cut behind the blade when the saw runs too fast.',
      },
      {
        title: 'Cut the slots',
        description:
          'Each leg has a slot to the middle, so the two legs slide into each other and make a cross. Cut the slots a little too narrow at first. Then file them until the legs fit without any movement.',
      },
      {
        title: 'Join the seat',
        description:
          'Turn the seat upside down and centre the cross on it. Mark the four ends, then drill and use two screws in each leg. Sit down carefully the first time, and tighten the screws again after a week.',
      },
    ],
  },
  {
    title: 'Save time with ready-made pellets',
    author: 'viktor',
    daysAgo: 9,
    category: 'Guides',
    description:
      'Why sort and shred? Order new pellets from our shop and start pressing the same week. Fast shipping across Europe and a discount for large orders.',
    difficulty: 'easy',
    time: '< 1 hour',
    moderation: 'rejected',
    moderationFeedback:
      'This is an advert, not a project. The library is for things people can make themselves from recycled plastic.',
    steps: [
      {
        title: 'Choose your pellets',
        description:
          'We have HDPE, PP and PS in more than thirty colours. All pellets are new, so the quality is always the same. Send us a message and we will help you choose the right one for your machine.',
      },
      {
        title: 'Place your order',
        description:
          'Orders over 500 kg get free shipping. Tell us your country and the amount you need, and we will send you a price list the same day. You can pay by card or by bank transfer.',
      },
      {
        title: 'Start pressing',
        description:
          'Your pellets arrive on a pallet within five working days. Open the bag and fill your mould. There is no sorting, washing or shredding, so you can make and sell more products every week.',
      },
    ],
  },
  {
    title: 'Shelf brackets from sheet offcuts',
    author: 'alda',
    daysAgo: 6,
    state: 'draft',
    category: 'Products',
    tags: ['HDPE'],
    description:
      'We throw away a strip of about 8 cm from every sheet. This turns two strips into a pair of shelf brackets.',
    difficulty: 'medium',
    time: '< 5 hours',
    moderation: null,
    steps: [
      {
        title: 'Glue the strips',
        description:
          'Still to write. We are testing how much weight the brackets hold after a month on the wall, and we want to share that number before we publish this. So far they hold 12 kg without bending.',
      },
    ],
  },
  {
    title: 'Injection-moulded comb',
    author: 'mirzo',
    daysAgo: 400,
    state: 'deleted',
    category: 'Products',
    description:
      'A small comb made with a hand injection machine and a milled aluminium mould. The teeth break too easily, so I took this project down.',
    difficulty: 'hard',
    time: '< 1 week',
    moderation: 'accepted',
    steps: [
      {
        title: 'Mill the mould',
        description:
          'Mill the comb shape into two aluminium blocks, 1.5 mm deep on each side. Add two pins so the halves always line up. Polish the teeth by hand, because scratches there make the plastic stick.',
      },
      {
        title: 'Fill the mould',
        description:
          'Heat clean PP to 220 °C and push it in with one steady pull. If the last teeth stay empty, warm the mould for a few minutes on the machine and try again with a little more plastic.',
      },
      {
        title: 'Open and trim',
        description:
          'Wait two minutes and open the mould. Cut off the extra plastic with a sharp knife, always away from your hand. Most of my combs lost a tooth here, and I never found a good way to stop that.',
      },
    ],
  },
];

export const buildProjects = (context: SeedContext): TablesInsert<'projects'>[] =>
  seedProjects.map((project) => ({
    ...buildPostDates(context.now, project),
    tenant_id: context.tenant_id,
    created_by: context.profileId(project.author),
    category: context.categoryId(project.category),
    tags: (project.tags ?? []).map((tag) => String(context.tagId(tag))),
    title: project.title,
    slug: convertToSlug(project.title),
    previous_slugs: [],
    description: project.description,
    difficulty_level: project.difficulty,
    time: project.time,
    moderation: project.moderation,
    moderation_feedback: project.moderationFeedback ?? null,
    file_link: project.fileLink ?? null,
    file_download_count: 0,
    total_views: 0,
    comment_count: 0,
  }));

export const buildProjectSteps = (
  { tenant_id }: SeedContext,
  projects: Tables<'projects'>[],
): TablesInsert<'project_steps'>[] => {
  const projectId = idFinder(
    'project',
    projects.map(({ id, title }) => [title, id]),
  );
  return seedProjects.flatMap((project) =>
    project.steps.map((step, index) => ({
      ...step,
      tenant_id,
      project_id: projectId(project.title),
      order: index + 1,
    })),
  );
};

export const buildRemakes = (
  { tenant_id, now, profileId }: SeedContext,
  projects: Tables<'projects'>[],
): TablesInsert<'remakes'>[] => {
  const projectId = idFinder(
    'project',
    projects.map(({ id, title }) => [title, id]),
  );
  return seedProjects.flatMap((project) =>
    (project.remakes ?? []).map((remake) => ({
      tenant_id,
      project_id: projectId(project.title),
      created_by: profileId(remake.author),
      created_at: daysAgo(now, remake.daysAgo),
      description: remake.description,
      images: [],
    })),
  );
};
