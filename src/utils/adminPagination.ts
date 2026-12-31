export function getAdminPagination(searchParams: URLSearchParams, pageSize: number) {
  const requestedPage = Math.floor(Number(searchParams.get('page')));
  const page =
    requestedPage > 0 && Number.isSafeInteger(requestedPage * pageSize) ? requestedPage : 1;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return {
    page,
    from,
    to,
    getTotalPages: (count: number | null | undefined) =>
      Math.max(1, Math.ceil((count ?? 0) / pageSize)),
  };
}
