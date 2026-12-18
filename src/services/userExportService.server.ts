import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, ImpactMetric, Json } from 'oa-shared';
import type { ExportTenant, UserExportRow } from 'src/pages/Admin/Users/Export/exportFields';
import { getImpactYears } from 'src/pages/Admin/Users/Export/exportFields';
import type { UserExportLogEntry, UserExportOption } from 'src/pages/Admin/Users/Export/types';

export const USER_EXPORT_PAGE_SIZE = 1000;
export const USER_EXPORT_HISTORY_SIZE = 20;

export class UserExportServiceServer {
  constructor(
    private client: SupabaseClient<Database>,
    private tenantId: string,
  ) {}

  async count(filters: Json) {
    const { data, error } = await this.client.rpc('get_user_export_count', {
      p_tenant_id: this.tenantId,
      p_filters: filters,
    });

    if (error) {
      throw error;
    }

    return Number(data);
  }

  async firstImpactYear() {
    const { data, error } = await this.client.rpc('get_user_export_first_impact_year', {
      p_tenant_id: this.tenantId,
    });

    if (error) {
      throw error;
    }

    return data ?? null;
  }

  async exportTenant(settings: {
    showImpact?: boolean;
    hasMembershipTiers?: boolean;
    impactMetrics: ImpactMetric[];
  }): Promise<ExportTenant> {
    const firstYear = await this.firstImpactYear();

    return {
      showImpact: !!settings.showImpact,
      hasMembership: !!settings.hasMembershipTiers,
      impactMetrics: settings.impactMetrics,
      impactYears: getImpactYears(firstYear, new Date().getFullYear()),
    };
  }

  private async page(filters: Json, afterId: number, pageSize: number) {
    const { data, error } = await this.client.rpc('get_user_export', {
      p_tenant_id: this.tenantId,
      p_filters: filters,
      p_after_id: afterId,
      p_limit: pageSize,
    });

    if (error) {
      throw error;
    }

    return data || [];
  }

  async *rows(filters: Json, pageSize = USER_EXPORT_PAGE_SIZE): AsyncGenerator<UserExportRow[]> {
    let rows = await this.page(filters, 0, pageSize);

    while (rows.length) {
      const next =
        rows.length < pageSize ? null : this.page(filters, rows[rows.length - 1].id, pageSize);
      next?.catch(() => undefined);

      yield rows;

      rows = next ? await next : [];
    }
  }

  async log(entry: { profileId: number; filters: Json; fields: string[]; rowCount: number }) {
    const { error } = await this.client.from('user_export_logs').insert({
      tenant_id: this.tenantId,
      profile_id: entry.profileId,
      filters: entry.filters,
      fields: entry.fields,
      row_count: entry.rowCount,
    });

    if (error) {
      throw error;
    }
  }

  async history(): Promise<UserExportLogEntry[]> {
    const { data, error } = await this.client
      .from('user_export_logs')
      .select('id, created_at, row_count, profile:profiles(display_name, username)')
      .eq('tenant_id', this.tenantId)
      .order('created_at', { ascending: false })
      .limit(USER_EXPORT_HISTORY_SIZE);

    if (error) {
      throw error;
    }

    return (data || []).map((log) => ({
      id: log.id,
      createdAt: log.created_at,
      rowCount: log.row_count,
      exportedBy: log.profile
        ? { displayName: log.profile.display_name, username: log.profile.username }
        : null,
    }));
  }

  async profileTypes(): Promise<UserExportOption[]> {
    const { data } = await this.client
      .from('profile_types')
      .select('id, display_name')
      .eq('tenant_id', this.tenantId)
      .order('order');

    return (data || []).map((type) => ({ id: type.id, displayName: type.display_name }));
  }

  async badges(): Promise<UserExportOption[]> {
    const { data } = await this.client
      .from('profile_badges')
      .select('id, display_name')
      .eq('tenant_id', this.tenantId)
      .order('display_name');

    return (data || []).map((badge) => ({ id: badge.id, displayName: badge.display_name }));
  }
}
