import { afterEach, describe, expect, it, vi } from 'vitest';
import { problemReportService } from './problemReportService';

const SEND_ERROR = "We couldn't send your report. Try again in a few minutes.";

const respond = (body: BodyInit, status: number) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status })));

afterEach(() => vi.unstubAllGlobals());

describe('problemReportService.send', () => {
  it('has no error when the report is saved', async () => {
    respond('{}', 201);

    expect(await problemReportService.send(new FormData())).toBeNull();
  });

  it('says what to fix', async () => {
    respond(JSON.stringify({ error: 'Choose a reason for your report.' }), 400);

    expect(await problemReportService.send(new FormData())).toBe('Choose a reason for your report.');
  });

  it.each([
    [JSON.stringify({ error: 'Error saving report' }), 500],
    ['Payload Too Large', 413],
  ])('asks to try again when it gets %s', async (body, status) => {
    respond(body, status);

    expect(await problemReportService.send(new FormData())).toBe(SEND_ERROR);
  });

  it('asks to try again when offline', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    expect(await problemReportService.send(new FormData())).toBe(SEND_ERROR);
  });
});
