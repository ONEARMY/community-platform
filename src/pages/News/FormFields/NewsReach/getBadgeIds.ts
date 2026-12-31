export const getBadgeIds = (profileBadges: (string | null)[] | null | undefined) =>
  (profileBadges || []).filter((id): id is string => id !== null);
