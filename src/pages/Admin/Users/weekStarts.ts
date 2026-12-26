const DAY_MS = 24 * 60 * 60 * 1000;

/** The Monday (UTC) of each of the last `count` weeks, oldest first, ending with this week. */
export const getWeekStarts = (now: Date, count: number) => {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const monday = today - ((now.getUTCDay() + 6) % 7) * DAY_MS;

  return Array.from({ length: count }, (_, i) => new Date(monday - (count - 1 - i) * 7 * DAY_MS));
};
