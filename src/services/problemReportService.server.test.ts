import { discordServiceServer } from 'src/services/discordService.server';
import { getSiteUrl } from 'src/utils/redirect.server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type NewProblemReport, ProblemReportServiceServer } from './problemReportService.server';
import { REPORT_REASONS } from './problemReports';
import { StorageServiceServer } from './storageService.server';
import { TenantSettingsService } from './tenantSettingsService.server';

vi.mock('src/services/discordService.server');
vi.mock('src/utils/redirect.server');
vi.mock('./storageService.server');
vi.mock('./tenantSettingsService.server');

const WEBHOOK = 'https://discord.com/api/webhooks/reports';

const report: NewProblemReport = {
  email: 'maker@example.com',
  reason: 'bug',
  page: 'https://example.com/library',
  details: 'It broke',
  profileId: 7,
};

const uploadImage = vi.fn();
const removeFiles = vi.fn();
const insert = vi.fn();

const service = (error: Error | null = null) => {
  insert.mockReturnValue({
    select: () => ({ single: async () => ({ data: error ? null : { id: 100000 }, error }) }),
  });

  return new ProblemReportServiceServer({ from: () => ({ insert }) } as any);
};

const lastMessage = () => vi.mocked(discordServiceServer.postWebhookRequest).mock.calls[0]?.[0];

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('TENANT_ID', 'precious-plastic');
  uploadImage.mockResolvedValue({ media: [], errors: [] });
  vi.mocked(StorageServiceServer).mockImplementation(function () {
    return { uploadImage, removeFiles } as any;
  });
  vi.mocked(TenantSettingsService).mockImplementation(function () {
    return { get: async () => ({ siteName: 'Precious Plastic' }) } as any;
  });
  vi.mocked(getSiteUrl).mockImplementation(async (_, path) => `https://example.com${path}`);
});

afterEach(() => vi.unstubAllEnvs());

describe('create', () => {
  it('saves the report with its screenshots in the private bucket', async () => {
    uploadImage.mockResolvedValue({ media: [{ path: 'reports/1.webp' }], errors: [] });
    const file = new File(['x'], 'My name\u202f.png', { type: 'image/png' });

    expect(await service().create(report, [file])).toBe(100000);

    const [[uploaded], , options] = uploadImage.mock.calls[0];
    expect(uploaded.name).toBe('screenshot-1.png');
    expect(options).toMatchObject({ bucket: 'precious-plastic-documents' });
    expect(insert).toHaveBeenCalledWith({
      email: 'maker@example.com',
      reason: 'bug',
      page: 'https://example.com/library',
      details: 'It broke',
      profile_id: 7,
      screenshots: ['reports/1.webp'],
      tenant_id: 'precious-plastic',
    });
  });

  it('saves nothing when a screenshot fails', async () => {
    uploadImage.mockResolvedValue({ media: [{ path: 'reports/1.webp' }], errors: ['2.png: no'] });

    await expect(service().create(report, [])).rejects.toThrow("couldn't upload your screenshots");
    expect(removeFiles).toHaveBeenCalledWith(['reports/1.webp']);
    expect(insert).not.toHaveBeenCalled();
  });

  it('removes the screenshots when the report cannot be saved', async () => {
    uploadImage.mockResolvedValue({ media: [{ path: 'reports/1.webp' }], errors: [] });
    const error = new Error('failed');

    await expect(service(error).create(report, [])).rejects.toBe(error);
    expect(removeFiles).toHaveBeenCalledWith(['reports/1.webp']);
  });
});

describe('notifyTeam', () => {
  it('posts the report to its own channel, without the email', async () => {
    vi.stubEnv('DISCORD_REPORTS_WEBHOOK_URL', WEBHOOK);

    await service().notifyTeam(100000, report);

    expect(discordServiceServer.postWebhookRequest).toHaveBeenCalledWith(
      '🛠️ New report on Precious Plastic: I found a website bug\n```It broke```\n<https://example.com/admin/reports?report=100000>',
      WEBHOOK,
    );
    expect(lastMessage()).not.toContain('maker@example.com');
  });

  it('shortens long details and keeps them inside the code block', async () => {
    vi.stubEnv('DISCORD_REPORTS_WEBHOOK_URL', WEBHOOK);

    await service().notifyTeam(100000, { ...report, details: `\`\`\`\n@here ${'a'.repeat(400)}` });

    expect(lastMessage()).toContain("'''");
    expect(lastMessage()?.match(/```/g)).toHaveLength(2);
    expect(lastMessage()?.length).toBeLessThan(400);
  });

  it('posts nothing without its own webhook', async () => {
    vi.stubEnv('DISCORD_REPORTS_WEBHOOK_URL', '');
    vi.stubEnv('DISCORD_WEBHOOK_URL', 'https://discord.com/api/webhooks/public');

    await service().notifyTeam(100000, report);

    expect(discordServiceServer.postWebhookRequest).not.toHaveBeenCalled();
  });
});

describe('getPage', () => {
  const getFilters = async (filters: Parameters<ProblemReportServiceServer['getPage']>[2]) => {
    const calls: unknown[][] = [];
    const query: any = new Proxy(
      {},
      {
        get: (_, name) =>
          name === 'then'
            ? undefined
            : (...args: unknown[]) => {
                calls.push([name, ...args]);
                return name === 'range' ? Promise.resolve({ data: [] }) : query;
              },
      },
    );

    await new ProblemReportServiceServer({ from: () => query } as any).getPage(1, 25, filters);

    return calls.filter(([name]) => ['eq', 'is', 'not', 'in'].includes(name as string));
  };

  const community = ['eq', 'tenant_id', 'precious-plastic'];

  it('only finds open reports of this community', async () => {
    expect(await getFilters({ states: ['open'], reasons: [...REPORT_REASONS] })).toEqual([
      community,
      ['is', 'closed_at', null],
    ]);
  });

  it('finds closed reports with the chosen reasons', async () => {
    expect(await getFilters({ states: ['closed'], reasons: ['content', 'login'] })).toEqual([
      community,
      ['not', 'closed_at', 'is', null],
      ['in', 'reason', ['content', 'login']],
    ]);
  });

  it('finds everything when nothing is filtered', async () => {
    expect(await getFilters({ states: ['open', 'closed'], reasons: [...REPORT_REASONS] })).toEqual([
      community,
    ]);
  });
});
