import type { ShouldRevalidateFunctionArgs } from 'react-router';

const ACADEMY_PATH = /^\/academy-v2(\/|$)/;

export function skipAcademyRevalidation({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) {
  const isAcademyPageChange =
    !formMethod &&
    currentUrl.href !== nextUrl.href &&
    ACADEMY_PATH.test(currentUrl.pathname) &&
    ACADEMY_PATH.test(nextUrl.pathname);

  return isAcademyPageChange ? false : defaultShouldRevalidate;
}
