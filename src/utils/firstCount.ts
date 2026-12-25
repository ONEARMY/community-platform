export const firstCount = (value: unknown) =>
  (value as { count: number }[] | null)?.[0]?.count ?? 0;
