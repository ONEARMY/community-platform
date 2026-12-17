import { copycat } from '@snaplet/copycat';
import type {
  commentsScalars,
  notifications_preferencesScalars,
  profile_badgesScalars,
  profilesScalars,
  projectsScalars,
  questionsScalars,
  remakesScalars,
  stripe_subscriptionsScalars,
  usersScalars,
} from '@snaplet/seed';

const EXTRA_PEOPLE = 30;
const SEED_NOW = new Date('2026-12-01T12:00:00.000Z');
const DAY = 24 * 60 * 60 * 1000;

const COUNTRIES = [
  'Brazil',
  'Germany',
  'India',
  'Kenya',
  'Mexico',
  'Netherlands',
  'Philippines',
  'Thailand',
  'United Kingdom',
  'Vietnam',
];

const IMPACT_YEARS = [2021, 2022, 2023, 2024, 2025, 2026];

const SUBSCRIPTION_STATUSES = ['active', 'active', 'paused', 'canceled', 'past_due', 'trialing'];

const daysBefore = (date: Date, days: number) => new Date(date.getTime() - days * DAY);

const toIso = (date: Date | null) => date?.toISOString() ?? null;

export const extraPeople = () =>
  Array.from({ length: EXTRA_PEOPLE }, (_, index) => {
    const key = `seed-person-${index}`;
    const firstName = copycat.firstName(key);
    const lastName = copycat.lastName(key);
    const username = `${firstName}${lastName}${index + 10}`.toLowerCase().replace(/[^a-z0-9]/g, '');

    return {
      username,
      email: `${username}@seed.com`,
      display_name: `${firstName} ${lastName}`,
      country: copycat.oneOf(key, COUNTRIES),
    };
  });

export const joinedAt = (index: number) => daysBefore(SEED_NOW, 30 + ((index * 137) % (11 * 365)));

const activeAt = (index: number, joined: Date) => {
  if (index % 5 === 4) {
    return null;
  }
  const sinceJoining = Math.floor((SEED_NOW.getTime() - joined.getTime()) / DAY);
  return daysBefore(SEED_NOW, (index * 53) % Math.max(sinceJoining, 1));
};

const impactYears = (index: number) =>
  IMPACT_YEARS.filter((year, position) => (index + position) % 4 !== 0 || year === 2026);

const impactFor = (index: number) => {
  const impact = Object.fromEntries(
    impactYears(index).map((year, position) => {
      const growth = position + 1;
      return [
        year,
        [
          { id: 'plastic', value: 500 * growth * ((index % 7) + 1), isVisible: true },
          { id: 'machines', value: (index + position) % 5, isVisible: true },
          { id: 'employees', value: 1 + ((index + position) % 8), isVisible: true },
          { id: 'volunteers', value: (index * 3 + position) % 40, isVisible: index % 3 !== 0 },
          { id: 'revenue', value: 2000 * growth * ((index % 5) + 1), isVisible: true },
        ],
      ];
    }),
  );

  return index % 2 === 0 ? JSON.stringify(impact) : impact;
};

export const variedProfile = (index: number, isSpace: boolean): Partial<profilesScalars> => {
  const joined = joinedAt(index);
  const active = activeAt(index, joined);

  return {
    created_at: joined.toISOString(),
    last_active: toIso(active),
    last_visited: toIso(active && daysBefore(active, -((index % 3) + 1))),
    signup_source: index % 4 === 3 ? 'membership' : 'sign_up',
    is_contactable: index % 7 === 6 ? null : index % 6 !== 5,
    total_views: (index * 37) % 400,
    impact: isSpace ? (impactFor(index) as profilesScalars['impact']) : null,
  };
};

export const variedUser = (index: number): Partial<usersScalars> => ({
  email_confirmed_at: index % 8 === 7 ? null : joinedAt(index).toISOString(),
});

export const seedNotificationPreferences = (
  profiles: profilesScalars[],
  tenant_id: string,
): Partial<notifications_preferencesScalars>[] =>
  profiles
    .filter((_, index) => index % 3 === 0)
    .map((profile, index) => ({
      tenant_id,
      user_id: profile.id,
      comments: true,
      replies: true,
      research_updates: true,
      is_unsubscribed: index % 3 === 2,
    }));

export const seedSubscriptions = (
  profiles: profilesScalars[],
  tierBadges: profile_badgesScalars[],
  tenant_id: string,
): Partial<stripe_subscriptionsScalars>[] =>
  profiles
    .filter((profile, index) => profile.auth_id && index % 4 === 1)
    .map((profile, index) => {
      const status = SUBSCRIPTION_STATUSES[index % SUBSCRIPTION_STATUSES.length];
      const firstPaid = daysBefore(SEED_NOW, 60 + index * 45);

      return {
        tenant_id,
        auth_id: profile.auth_id!,
        stripe_customer_id: `cus_seed_${profile.id}`,
        stripe_subscription_id: `sub_seed_${profile.id}`,
        status,
        tier_badge_id: tierBadges[index % tierBadges.length].id,
        first_paid_at: status === 'trialing' ? null : firstPaid.toISOString(),
        pause_scheduled_at:
          status === 'paused' ? daysBefore(SEED_NOW, -(10 + index)).toISOString() : null,
        cancel_at:
          status === 'canceled' || index % 5 === 0
            ? daysBefore(SEED_NOW, -(30 + index * 3)).toISOString()
            : null,
        updated_at: daysBefore(SEED_NOW, index).toISOString(),
      };
    });

export const seedComments = (
  profiles: profilesScalars[],
  questions: questionsScalars[],
  tenant_id: string,
): Partial<commentsScalars>[] =>
  questions.length
    ? profiles.flatMap((profile, index) =>
        Array.from({ length: index % 4 }, (_, count) => ({
          tenant_id,
          created_by: profile.id,
          comment: copycat.sentence(`seed-comment-${index}-${count}`),
          source_type: 'questions',
          source_id: questions[(index + count) % questions.length].id,
          created_at: daysBefore(SEED_NOW, index + count * 7).toISOString(),
          deleted: count === 2 ? true : null,
        })),
      )
    : [];

export const seedRemakes = (
  profiles: profilesScalars[],
  projects: projectsScalars[],
  tenant_id: string,
): Partial<remakesScalars>[] =>
  projects.length
    ? profiles
        .filter((_, index) => index % 5 === 2)
        .flatMap((profile, index) =>
          Array.from({ length: (index % 2) + 1 }, (_, count) => ({
            tenant_id,
            created_by: profile.id,
            project_id: projects[(index + count) % projects.length].id,
            description: copycat.sentence(`seed-remake-${index}-${count}`),
            images: [],
          })),
        )
    : [];
