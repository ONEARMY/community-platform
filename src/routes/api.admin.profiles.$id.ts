import { HTTPException } from 'hono/http-exception';
import type { AdminProfileChanges, AdminProfileDetails, DBProfile } from 'oa-shared';
import { UserRole, userVisitorPreferencePolicies } from 'oa-shared';
import type { ActionFunctionArgs, LoaderFunctionArgs, MiddlewareFunction } from 'react-router';
import { ProfileFactory } from 'src/factories/profileFactory.server';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { getAdminUserOverview } from 'src/services/adminUserOverview.server';
import { ImpactServiceServer } from 'src/services/impactService.server';
import { ProfileBadgeServiceServer } from 'src/services/profileBadgeService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { ProfileTypesServiceServer } from 'src/services/profileTypesService.server';
import { methodNotAllowedError, notFoundError, validationError } from 'src/utils/httpException';
import { validateUrl } from 'src/utils/validators';

type ServerClient = ReturnType<typeof createSupabaseServerClient>['client'];

const ROLES: string[] = Object.values(UserRole);
const UNIQUE_VIOLATION = '23505';
const BOOLEAN_FIELDS = ['isContactable', 'isBlockedFromMessaging', 'donationsEnabled'] as const;

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
];

const getProfile = async (client: ServerClient, idParam: string | undefined) => {
  const id = Number(idParam);

  if (!id) {
    throw validationError('A valid id is required', 'id');
  }

  const profile = await new ProfileServiceServer(client).getById(id);

  if (!profile) {
    throw notFoundError('Profile');
  }

  return profile;
};

const getProfileType = async (client: ServerClient, profileTypeId: number) => {
  const profileTypes = await new ProfileTypesServiceServer(client).get();
  const profileType = profileTypes.find((type) => type.id === profileTypeId);

  if (!profileType) {
    throw validationError('Choose a profile type', 'profileTypeId');
  }

  return profileType;
};

const getBadgeChanges = async (client: ServerClient, profile: DBProfile, badgeIds: number[]) => {
  const options = await new ProfileBadgeServiceServer(client).getAdminOptions();
  const heldIds = (profile.badges ?? []).map((badge) => badge.profile_badges.id);
  const toAdd = badgeIds.filter((id) => !heldIds.includes(id));
  const toRemove = heldIds.filter((id) => !badgeIds.includes(id));
  const isEditable = (id: number) =>
    options.some((option) => option.id === id && !option.isSetByStripe);

  if (![...toAdd, ...toRemove].every(isEditable)) {
    throw validationError("You can only change badges that Stripe doesn't set", 'badgeIds');
  }

  return { toAdd, toRemove };
};

const validateChanges = (changes: AdminProfileChanges) => {
  if (changes.displayName !== undefined && !changes.displayName.trim()) {
    throw validationError('Display name is required', 'displayName');
  }

  if (changes.website && validateUrl(changes.website)) {
    throw validationError('Website must be a full link, like https://example.com', 'website');
  }

  if (
    changes.visitorPolicy &&
    !userVisitorPreferencePolicies.includes(changes.visitorPolicy.policy)
  ) {
    throw validationError('Choose a visitor policy', 'visitorPolicy');
  }

  if (changes.roles && !changes.roles.every((role) => ROLES.includes(role))) {
    throw validationError('Choose a valid role', 'roles');
  }

  if (!Object.keys(changes.impact ?? {}).every((year) => /^\d{4}$/.test(year))) {
    throw validationError('Choose a valid year', 'impact');
  }

  const invalidField = BOOLEAN_FIELDS.find(
    (field) => changes[field] !== undefined && typeof changes[field] !== 'boolean',
  );

  if (invalidField) {
    throw validationError(`${invalidField} must be true or false`, invalidField);
  }
};

const changeProfileType = async (
  profileService: ProfileServiceServer,
  profile: DBProfile,
  target: { id: number; isSpace: boolean; name: string },
) => {
  const isSpace = !!profile.type?.is_space;

  if (target.isSpace && !isSpace) {
    await profileService.convertToSpace(profile.id, target.id);
    return;
  }

  if (!target.isSpace && isSpace) {
    await profileService.convertToMember(profile.id);
  }

  if (target.isSpace || target.name !== 'member' || !isSpace) {
    await profileService.updateProfileType(profile.id, target.id);
  }
};

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    const profile = await getProfile(client, params.id);
    const [badgeOptions, profileTypes, overview] = await Promise.all([
      new ProfileBadgeServiceServer(client).getAdminOptions(),
      new ProfileTypesServiceServer(client).get(),
      getAdminUserOverview(createSupabaseAdminServerClient(), profile, process.env.TENANT_ID!),
    ]);
    const details: AdminProfileDetails = {
      profile: new ProfileFactory(client).fromDB(profile),
      signupSource: profile.signup_source ?? null,
      badgeOptions,
      profileTypes: profileTypes.map(({ id, displayName, isSpace }) => ({
        id,
        displayName,
        isSpace: !!isSpace,
      })),
      overview,
    };

    return Response.json(details, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error loading profile:', error);
    return Response.json({ error: 'Error loading profile' }, { status: 500, headers });
  }
};

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    if (request.method !== 'PATCH') {
      throw methodNotAllowedError();
    }

    const profile = await getProfile(client, params.id);
    const changes = (await request.json().catch(() => {
      throw validationError('Invalid request body');
    })) as AdminProfileChanges;

    validateChanges(changes);

    const profileService = new ProfileServiceServer(client);
    const profileType =
      changes.profileTypeId !== undefined && changes.profileTypeId !== profile.profile_type
        ? await getProfileType(client, changes.profileTypeId)
        : null;
    const badgeChanges = changes.badgeIds
      ? await getBadgeChanges(client, profile, changes.badgeIds)
      : null;

    if (changes.username !== undefined) {
      await profileService.validateUsername(profile.id, changes.username);
    }

    await profileService.updateChangedFields(profile.id, changes);

    for (const [year, fields] of Object.entries(changes.impact ?? {})) {
      const { error } = await new ImpactServiceServer(client).update(
        profile.id,
        Number(year),
        fields,
      );

      if (error) {
        throw error;
      }
    }

    if (badgeChanges) {
      await profileService.updateBadges(profile.id, badgeChanges.toAdd, badgeChanges.toRemove);
    }

    if (profileType) {
      await changeProfileType(profileService, profile, profileType);
    }

    if (changes.roles) {
      await profileService.setRoles(profile.id, changes.roles);
    }

    return Response.json({}, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    if ((error as { code?: string })?.code === UNIQUE_VIOLATION) {
      return validationError('Username is already taken', 'username').getResponse();
    }

    logger.error('Error saving profile:', error);
    return Response.json({ error: 'Error saving profile' }, { status: 500, headers });
  }
};
