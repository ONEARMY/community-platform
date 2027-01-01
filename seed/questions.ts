import type { Tables, TablesInsert } from '../shared/database.types';
import { convertToSlug } from '../src/utils/slug';
import { buildPostDates, idFinder, type SeedContext, type SeedPost } from './content';
import { daysAgo } from './people';

type SeedAnswer = { author: string; daysAgo: number; text: string; acceptedDaysAgo?: number };

type SeedQuestion = SeedPost & { description: string; answers?: SeedAnswer[] };

export const seedQuestions: SeedQuestion[] = [
  {
    title: 'Why do my HDPE sheets warp when they cool?',
    author: 'sampath',
    daysAgo: 55,
    tags: ['HDPE', 'Sheet press'],
    description:
      "I built Alda's sheet press with a 6 tonne jack. The sheets look good when they come out, but after ten minutes the corners lift by about 1 cm. I heat to 180 °C for 25 minutes and open the press straight away. What am I doing wrong?",
    usefulTo: ['alda', 'melisa', 'galena'],
    answers: [
      {
        author: 'veniamin',
        daysAgo: 54,
        text: 'Check the temperature in the corners of the plates first. If one side is cooler, it shrinks at a different speed and pulls the sheet.',
      },
      {
        author: 'melisa',
        daysAgo: 53,
        acceptedDaysAgo: 52,
        text: 'You are opening the press too early. HDPE shrinks a lot as it cools, and the outside cools before the middle. Keep the pressure on until the sheet is below 60 °C. If you need the press for the next sheet, clamp the hot one between two flat boards instead.',
      },
    ],
  },
  {
    title: 'Which bottle caps should we turn away?',
    author: 'galena',
    daysAgo: 75,
    tags: ['Sorting'],
    description:
      'People bring us all kinds of caps on Saturdays. Some have a metal ring or a soft seal inside. Do you take those apart, or do you say no?',
    usefulTo: ['akrom', 'liana'],
    answers: [
      {
        author: 'akrom',
        daysAgo: 74,
        text: 'We say no to anything with metal, because one piece can damage the shredder. Soft seals are fine if they come out with a small screwdriver.',
      },
      {
        author: 'jere',
        daysAgo: 73,
        text: 'We put a sample board next to the bin, with yes on one side and no on the other. It saves us a lot of explaining.',
      },
    ],
  },
  {
    title: 'How do you photograph a step with moving parts?',
    author: 'cortney',
    daysAgo: 2,
    description:
      "I am helping Veniamin show how his shredder lid works. A photo doesn't make it clear that the motor stops when the lid opens. Do you use arrows, two photos next to each other, or a short video?",
  },
  {
    title: 'How thick should a stool seat be?',
    author: 'sampath',
    daysAgo: 21,
    state: 'draft',
    tags: ['HDPE'],
    description: 'My seat is 12 mm and bends a little when I sit on it. I want to measure how much',
  },
  {
    title: 'Who needs cheap pellets this month?',
    author: 'viktor',
    daysAgo: 8,
    state: 'deleted',
    description: 'Big discount on HDPE and PP pellets until Friday. Send me a message for prices.',
  },
];

export const buildQuestions = (context: SeedContext): TablesInsert<'questions'>[] =>
  seedQuestions.map((question) => ({
    ...buildPostDates(context.now, question),
    tenant_id: context.tenant_id,
    created_by: context.profileId(question.author),
    category: context.categoryId('Questions'),
    tags: (question.tags ?? []).map(context.tagId),
    title: question.title,
    slug: convertToSlug(question.title),
    previous_slugs: [],
    description: question.description,
    images: [],
    moderation: 'accepted',
    comment_count: 0,
    total_views: 0,
  }));

export const buildAnswers = (
  { tenant_id, now, profileId }: SeedContext,
  questions: Tables<'questions'>[],
): TablesInsert<'comments'>[] => {
  const questionId = idFinder(
    'question',
    questions.map(({ id, title }) => [title, id]),
  );
  return seedQuestions.flatMap(({ title, answers = [] }) =>
    answers.map((answer) => ({
      tenant_id,
      source_type: 'questions',
      source_id: questionId(title),
      created_by: profileId(answer.author),
      created_at: daysAgo(now, answer.daysAgo),
      comment: answer.text,
    })),
  );
};

export const buildAcceptedAnswers = (now: Date, comments: Tables<'comments'>[]) =>
  seedQuestions
    .flatMap(({ answers = [] }) => answers)
    .flatMap(({ text, acceptedDaysAgo }) => {
      const comment = comments.find((candidate) => candidate.comment === text);
      if (acceptedDaysAgo === undefined || !comment?.source_id) {
        return [];
      }

      return [
        {
          questionId: comment.source_id,
          accepted_answer_id: comment.id,
          accepted_answer_date: daysAgo(now, acceptedDaysAgo),
        },
      ];
    });
