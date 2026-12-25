import { NotificationsPreferencesViaEmailFormData } from 'oa-shared';
import { logger } from 'src/logger';
import { notificationsPreferencesViaEmailService } from 'src/services/notificationsPreferencesViaEmailService';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const createFetchResponse = (data: any, ok = true, status = 200) => ({
  ok,
  status,
  json: async () => data,
});

const mockContentReachField = { value: 'all', label: 'Never' };

describe('notificationsPreferencesViaEmailService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  describe('getPreferences', () => {
    it('should return preferences when API call succeeds', async () => {
      const mockPreferences = {
        isContactable: true,
      };

      global.fetch = vi.fn().mockResolvedValue(createFetchResponse(mockPreferences));

      const result = await notificationsPreferencesViaEmailService.getPreferences('user123');

      expect(fetch).toHaveBeenCalledWith('/api/notifications-preferences-via-email/user123');
      expect(result).toEqual(mockPreferences);
    });

    it('should return null when API returns HTTP error', async () => {
      global.fetch = vi.fn().mockResolvedValue(createFetchResponse({}, false, 404));

      const consoleSpy = vi.spyOn(logger, 'error').mockImplementation(() => undefined);

      const result = await notificationsPreferencesViaEmailService.getPreferences('user123');

      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('HTTP error! status: 404');

      consoleSpy.mockRestore();
    });

    it('should return null when network error occurs', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const consoleSpy = vi.spyOn(logger, 'error').mockImplementation(() => undefined);

      const result = await notificationsPreferencesViaEmailService.getPreferences('user123');

      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith(new Error('Network error'));

      consoleSpy.mockRestore();
    });

    it('should return null when JSON parsing fails', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
      });

      const consoleSpy = vi.spyOn(logger, 'error').mockImplementation(() => undefined);

      const result = await notificationsPreferencesViaEmailService.getPreferences('user123');

      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith(new Error('Invalid JSON'));

      consoleSpy.mockRestore();
    });
  });

  describe('setPreferences', () => {
    it('should send POST request with form data for preference updates', async () => {
      const mockResponse = createFetchResponse({ success: true });
      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const testData = {
        comments: true,
        replies: false,
        researchUpdates: true,
        userCode: 'user123',
        isContactable: true,
        contentReach: mockContentReachField,
        isUnsubscribed: false,
      } satisfies NotificationsPreferencesViaEmailFormData;

      const result = await notificationsPreferencesViaEmailService.setPreferences(testData);

      expect(fetch).toHaveBeenCalledWith(
        '/api/notifications-preferences-via-email/user123',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        }),
      );

      const formData = (fetch as any).mock.calls[0][1].body;
      expect(formData.get('comments')).toBe('true');
      expect(formData.get('replies')).toBe('false');
      expect(formData.get('researchUpdates')).toBe('true');
      expect(formData.get('isUnsubscribed')).toBe('false');
      expect(formData.get('contentReach')).toBe('all');
      expect(result).toBe(mockResponse);
    });

    it('should handle boolean false values correctly in form data', async () => {
      const mockResponse = createFetchResponse({ success: true });
      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const testData = {
        comments: false,
        replies: false,
        researchUpdates: false,
        userCode: 'user123',
        isContactable: true,
        contentReach: mockContentReachField,
        isUnsubscribed: false,
      } satisfies NotificationsPreferencesViaEmailFormData;

      await notificationsPreferencesViaEmailService.setPreferences(testData);

      const formData = (fetch as any).mock.calls[0][1].body;
      expect(formData.get('comments')).toBe('false');
      expect(formData.get('replies')).toBe('false');
      expect(formData.get('researchUpdates')).toBe('false');
      expect(formData.get('contentReach')).toBe('all');
    });
  });

  describe('unsubscribe', () => {
    it('should send POST request with unsubscribe data', async () => {
      const mockResponse = createFetchResponse({ success: true });
      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const result = await notificationsPreferencesViaEmailService.unsubscribe('user123');

      expect(fetch).toHaveBeenCalledWith(
        '/api/notifications-preferences-via-email/user123',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        }),
      );

      const formData = (fetch as any).mock.calls[0][1].body;
      expect(formData.get('comments')).toBe('false');
      expect(formData.get('replies')).toBe('false');
      expect(formData.get('researchUpdates')).toBe('false');
      expect(formData.get('isUnsubscribed')).toBe('true');
      expect(result).toBe(mockResponse);
    });
  });

  it('sends no reach as none', async () => {
    global.fetch = vi.fn().mockResolvedValue(createFetchResponse({ success: true }));

    await notificationsPreferencesViaEmailService.setPreferences({
      comments: true,
      replies: true,
      researchUpdates: true,
      userCode: 'user123',
      isContactable: true,
      contentReach: null,
      isUnsubscribed: false,
    });

    expect((fetch as any).mock.calls[0][1].body.get('contentReach')).toBe('none');
  });

  it('turns news off when unsubscribing', async () => {
    global.fetch = vi.fn().mockResolvedValue(createFetchResponse({ success: true }));

    await notificationsPreferencesViaEmailService.unsubscribe('user123');

    expect((fetch as any).mock.calls[0][1].body.get('contentReach')).toBe('none');
  });

  it('sends the news an unsubscribe came from', async () => {
    global.fetch = vi.fn().mockResolvedValue(createFetchResponse({ success: true }));

    await notificationsPreferencesViaEmailService.unsubscribe(
      'user123',
      'source_type=news&source_id=42',
    );

    expect(fetch).toHaveBeenCalledWith(
      '/api/notifications-preferences-via-email/user123?source_type=news&source_id=42',
      expect.anything(),
    );
  });

  describe('setReach', () => {
    it('sends only the reach, with the news it came from', async () => {
      global.fetch = vi.fn().mockResolvedValue(createFetchResponse({}));

      await notificationsPreferencesViaEmailService.setReach(
        'user123',
        'all',
        'source_type=news&source_id=42',
      );

      const [url, options] = (fetch as any).mock.calls[0];
      expect(url).toBe(
        '/api/notifications-preferences-via-email/user123?source_type=news&source_id=42',
      );
      expect([...options.body.entries()]).toEqual([
        ['intent', 'setReach'],
        ['reach', 'all'],
      ]);
    });

    it('throws when the change is not saved', async () => {
      global.fetch = vi.fn().mockResolvedValue(createFetchResponse({}, false, 400));

      await expect(
        notificationsPreferencesViaEmailService.setReach('user123', 'all'),
      ).rejects.toThrow("We couldn't save your choice. Try again.");
    });
  });
});
