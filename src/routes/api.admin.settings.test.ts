import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.admin.settings';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/tenantSettingsService.server');

const setup = () => {
  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {},
    headers: new Headers(),
  });

  const update = vi.fn().mockResolvedValue(undefined);

  (TenantSettingsService as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { update };
  });

  return { update };
};

const put = (body: object) =>
  action({
    request: new Request('http://localhost/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
    params: {},
    context: {},
  } as any) as Promise<Response>;

describe('admin settings', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects a colour that is not hex', async () => {
    const { update } = setup();

    const res = await put({ colorSecondary: 'red;}</style>' });

    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it('requires the primary and accent colours', async () => {
    const { update } = setup();

    const res = await put({ colorPrimary: '' });

    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it('saves the theme colours and keeps fields that are not sent', async () => {
    const { update } = setup();

    const res = await put({
      colorPrimary: '#fee77b',
      colorPrimaryHover: '#ffde45',
      colorAccent: '#FFF',
      colorAccentHover: '#eee',
      colorSecondary: '',
    });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith({
      colorPrimary: '#fee77b',
      colorPrimaryHover: '#ffde45',
      colorAccent: '#FFF',
      colorAccentHover: '#eee',
      colorSecondary: null,
      newsCtaTitle: undefined,
      newsCtaBody: undefined,
      newsCtaImageUrl: undefined,
      newsCtaHelpLink: undefined,
    });
  });

  it('saves the call to action', async () => {
    const { update } = setup();

    const res = await put({
      newsCtaTitle: ' Join us ',
      newsCtaBody: 'Members read everything',
      newsCtaImageUrl: 'https://example.com/icon.png',
      newsCtaHelpLink: '/academy',
    });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        colorPrimary: undefined,
        newsCtaTitle: 'Join us',
        newsCtaBody: 'Members read everything',
        newsCtaImageUrl: 'https://example.com/icon.png',
        newsCtaHelpLink: '/academy',
      }),
    );
  });

  it('rejects an image that is not a url', async () => {
    const { update } = setup();

    const res = await put({ newsCtaImageUrl: 'javascript:alert(1)' });

    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it('saves the share photos and message', async () => {
    const { update } = setup();

    const res = await put({
      growPhotos: [' https://example.com/one.jpg ', 'https://example.com/two.jpg'],
      shareMessage: ' Come and see ',
    });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        growPhotos: ['https://example.com/one.jpg', 'https://example.com/two.jpg'],
        shareMessage: 'Come and see',
      }),
    );
  });

  it('saves the link preview title and picture', async () => {
    const { update } = setup();

    const res = await put({
      socialSiteTitle: ' Join us ',
      socialSiteImage: 'https://example.com/one.jpg',
    });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        socialSiteTitle: 'Join us',
        socialSiteImage: 'https://example.com/one.jpg',
      }),
    );
  });

  it('rejects a link preview picture that is not a url', async () => {
    const { update } = setup();

    const res = await put({ socialSiteImage: 'photo.jpg' });

    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it.each([
    [' People sharing ideas ', 'People sharing ideas'],
    ['', null],
    ['   ', null],
  ])('saves the link preview description %o as %o', async (socialSiteDescription, expected) => {
    const { update } = setup();

    const res = await put({ socialSiteDescription });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ socialSiteDescription: expected }),
    );
  });

  it.each([
    ['more than six', Array(7).fill('https://example.com/photo.jpg')],
    ['a photo that is not a url', ['photo.jpg']],
    ['a photo that is not text', [42]],
    ['an empty photo', [' ']],
    ['a value that is not a list', 'https://example.com/photo.jpg'],
  ])('rejects share photos with %s', async (_, growPhotos) => {
    const { update } = setup();

    const res = await put({ growPhotos });

    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it('saves the welcome email', async () => {
    const { update } = setup();
    const content = { type: 'doc', content: [{ type: 'text', text: 'Hi {name}' }] };

    const res = await put({
      welcomeEmailFromName: ' Dave ',
      welcomeEmailSubject: 'Welcome',
      welcomeEmailContent: content,
    });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        welcomeEmailFromName: 'Dave',
        welcomeEmailSubject: 'Welcome',
        welcomeEmailContent: content,
      }),
    );
  });

  it('turns the welcome email off when the body is empty', async () => {
    const { update } = setup();

    const res = await put({
      welcomeEmailSubject: '',
      welcomeEmailContent: { type: 'doc', content: [{ type: 'paragraph' }] },
    });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ welcomeEmailSubject: null, welcomeEmailContent: null }),
    );
  });

  it('requires a subject for the welcome email', async () => {
    const { update } = setup();

    const res = await put({
      welcomeEmailSubject: '',
      welcomeEmailContent: { type: 'doc', content: [{ type: 'text', text: 'Hi' }] },
    });

    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it('rejects welcome email content that is not a document', async () => {
    const { update } = setup();

    const res = await put({ welcomeEmailSubject: 'Hi', welcomeEmailContent: '<p>Hi</p>' });

    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it('rejects a help link that is not a url or path', async () => {
    const { update } = setup();

    const res = await put({ newsCtaHelpLink: 'javascript:alert(1)' });

    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  it('saves the impact switch and metrics', async () => {
    const { update } = setup();

    const res = await put({
      showImpact: true,
      impactMetrics: [
        {
          id: 'plastic',
          label: ' Plastic recycled ',
          question: 'How many kg of plastic did you recycle?',
          unit: 'kg',
          total: 'sum',
          iconUrl: 'https://example.com/plastic.svg',
          highlight: true,
        },
        { id: 'volunteers', label: 'Volunteers', question: 'How many?', unit: ' ', total: 'latest', highlight: true, archived: true },
      ],
    });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        showImpact: true,
        impactMetrics: [
          {
            id: 'plastic',
            label: 'Plastic recycled',
            question: 'How many kg of plastic did you recycle?',
            unit: 'kg',
            total: 'sum',
            iconUrl: 'https://example.com/plastic.svg',
            highlight: true,
          },
          { id: 'volunteers', label: 'Volunteers', question: 'How many?', total: 'latest', archived: true },
        ],
      }),
    );
  });

  it.each([
    ['duplicate ids', [
      { id: 'plastic', label: 'A', question: 'A?', unit: 'kg', total: 'sum' },
      { id: 'plastic', label: 'B', question: 'B?', unit: 'kg', total: 'sum' },
    ]],
    ['an invalid id', [{ id: 'Plastic Recycled', label: 'A', question: 'A?', unit: 'kg', total: 'sum' }]],
    ['a missing question', [{ id: 'plastic', label: 'A', question: ' ', unit: 'kg', total: 'sum' }]],
    ['an unknown total', [{ id: 'plastic', label: 'A', question: 'A?', unit: 'kg', total: 'average' }]],
    ['an icon that is not a url', [{ id: 'plastic', label: 'A', question: 'A?', unit: 'kg', total: 'sum', iconUrl: 'icon.svg' }]],
  ])('rejects impact metrics with %s', async (_, impactMetrics) => {
    const { update } = setup();

    const res = await put({ impactMetrics });

    expect(res.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });
});
