import { HTTPException } from 'hono/http-exception';
import { UserRole } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { getExportFields, getPresetKeys } from 'src/pages/Admin/Users/Export/exportFields';
import {
  isMissingDays,
  parseExportFilters,
  parseFieldKeys,
  toFilterJson,
} from 'src/pages/Admin/Users/Export/exportQuery';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { UserExportServiceServer } from 'src/services/userExportService.server';
import { CSV_BYTE_ORDER_MARK, toCsvRow } from 'src/utils/csv';
import { forbiddenError, unauthorizedError, validationError } from 'src/utils/httpException';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    const claims = await client.auth.getClaims();

    if (!claims.data?.claims) {
      throw unauthorizedError();
    }

    const { data: profiles } = await client
      .from('profiles')
      .select('id,roles')
      .eq('auth_id', claims.data.claims.sub)
      .limit(1);

    const profile = profiles?.at(0);

    if (!profile?.roles?.includes(UserRole.ADMIN)) {
      throw forbiddenError();
    }

    const tenantId = process.env.TENANT_ID!;
    const service = new UserExportServiceServer(createSupabaseAdminServerClient(), tenantId);
    const settingsService = new TenantSettingsService(client);
    const [settings, standardFields] = await Promise.all([
      settingsService.get(),
      settingsService.getUserExportFields(),
    ]);
    const fields = getExportFields(await service.exportTenant(settings));

    const params = new URL(request.url).searchParams;
    const keys =
      parseFieldKeys(
        params,
        fields.map((field) => field.key),
      ) ?? getPresetKeys(fields, standardFields);

    if (!keys.length) {
      throw validationError('Choose at least one field to export', 'fields');
    }

    const chosen = fields.filter((field) => keys.includes(field.key));
    const exportFilters = parseExportFilters(params);

    if (isMissingDays(exportFilters)) {
      throw validationError('Enter a number of days', 'days');
    }

    const filters = toFilterJson(exportFilters);
    const rowCount = await service.count(filters);
    await service.log({ profileId: profile.id, filters, fields: keys, rowCount });

    const encoder = new TextEncoder();

    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          controller.enqueue(
            encoder.encode(CSV_BYTE_ORDER_MARK + toCsvRow(chosen.map((field) => field.key))),
          );

          for await (const rows of service.rows(filters)) {
            const csv = rows
              .map((row) => toCsvRow(chosen.map((field) => field.value(row))))
              .join('');
            controller.enqueue(encoder.encode(csv));
          }

          controller.close();
        } catch (error) {
          logger.error('Error streaming user export:', error);
          controller.error(error);
        }
      },
    });

    const date = new Date().toISOString().slice(0, 10);
    headers.set('Content-Type', 'text/csv; charset=utf-8');
    headers.set('Content-Disposition', `attachment; filename="${tenantId}-users-${date}.csv"`);
    headers.set('Cache-Control', 'no-store');

    return new Response(body, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error exporting users:', error);
    return Response.json({ error: 'Error exporting users' }, { status: 500, headers });
  }
};
