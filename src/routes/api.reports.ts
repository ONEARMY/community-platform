import { HTTPException } from 'hono/http-exception';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { sessionContext } from 'src/context';
import { logger } from 'src/logger';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import {
  type NewProblemReport,
  ProblemReportServiceServer,
} from 'src/services/problemReportService.server';
import {
  getScreenshotsError,
  isReportReason,
  REPORT_DETAILS_MAX_LENGTH,
  REPORT_PAGE_MAX_LENGTH,
} from 'src/services/problemReports';
import { getTurnstileSiteKey, isTurnstileTokenValid } from 'src/services/turnstile.server';
import { methodNotAllowedError, validationError } from 'src/utils/httpException';
import { validateEmail } from 'src/utils/validators';

const EMAIL_MAX_LENGTH = 254;

export const middleware: MiddlewareFunction<Response>[] = [sessionMiddleware];

export const loader = async () => Response.json({ turnstileSiteKey: await getTurnstileSiteKey() });

export const action = async ({ request, context }: ActionFunctionArgs) => {
  try {
    if (request.method !== 'POST') {
      throw methodNotAllowedError();
    }

    const formData = await request.formData();
    const session = context.get(sessionContext);
    const email = session ? await getAccountEmail(request) : getText(formData, 'email');
    const screenshots = formData
      .getAll('screenshots')
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);
    const report = validateReport(formData, email, session?.profileId ?? null, screenshots);

    if (!session && !(await isTurnstileTokenValid(getText(formData, 'cf-turnstile-token')))) {
      throw validationError("We couldn't check that you're human. Try again.");
    }

    const service = new ProblemReportServiceServer(createSupabaseAdminServerClient());
    const id = await service.create(report, screenshots);
    service.notifyTeam(id, report);

    return Response.json({}, { status: 201 });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error saving report:', error);
    return Response.json({ error: 'Error saving report' }, { status: 500 });
  }
};

const getText = (formData: FormData, name: string) => {
  const value = formData.get(name);

  return typeof value === 'string' ? value.trim() : '';
};

const getAccountEmail = async (request: Request) => {
  const { client } = createSupabaseServerClient(request);
  const claims = await client.auth.getClaims();

  return claims.data?.claims.email ?? '';
};

const validateReport = (
  formData: FormData,
  email: string,
  profileId: number | null,
  screenshots: File[],
): NewProblemReport => {
  const reason = formData.get('reason');
  const page = getText(formData, 'page');
  const details = getText(formData, 'details');
  const screenshotsError = getScreenshotsError(screenshots);

  if (email.length > EMAIL_MAX_LENGTH || validateEmail(email)) {
    throw validationError('Check your email address, then try again.', 'email');
  }

  if (!isReportReason(reason)) {
    throw validationError('Choose a reason for your report.', 'reason');
  }

  if (!page || page.length > REPORT_PAGE_MAX_LENGTH) {
    throw validationError("We couldn't find the page you were on. Try again.", 'page');
  }

  if (!details || details.length > REPORT_DETAILS_MAX_LENGTH) {
    throw validationError(
      `Add some details, up to ${REPORT_DETAILS_MAX_LENGTH} characters.`,
      'details',
    );
  }

  if (screenshotsError) {
    throw validationError(screenshotsError, 'screenshots');
  }

  return { email, reason, page, details, profileId };
};
